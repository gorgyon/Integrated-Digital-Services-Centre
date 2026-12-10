/** Transparent, deterministic vacancy matching. No AI and no inferred credentials. */

export type MatchStatus = "eligible" | "potential" | "not_eligible";
export type ClosingFilter = "all" | "7" | "30" | "90";
export type SouthAfricaEligibilityStatus = "open" | "restricted" | "location_only" | "unverified";
export interface MatchFilters {
  category: string;
  location: string;
  country: string;
  search: string;
  closing: ClosingFilter;
  status: MatchStatus | "all";
  southAfricaOnly: boolean;
  savedOnly: boolean;
  page: number;
}

const CATEGORIES = ["all", "job", "bursary", "scholarship", "internship", "learnership", "apprenticeship", "grant", "other"];
const STATUSES = ["all", "eligible", "potential", "not_eligible"];

export function cleanMatchFilters(input: object): MatchFilters {
  const values = input as Record<string, unknown>;
  const category = typeof values["category"] === "string" && CATEGORIES.includes(values["category"]) ? values["category"] : "all";
  const status = typeof values["status"] === "string" && STATUSES.includes(values["status"]) ? values["status"] as MatchStatus | "all" : "all";
  const closingValue = String(values["closing"] ?? "all");
  const closing: ClosingFilter = closingValue === "7" || closingValue === "30" || closingValue === "90" ? closingValue : "all";
  const page = Math.max(1, Math.min(10000, Math.floor(Number(values["page"])) || 1));
  const southAfricaOnly = values["southAfricaOnly"] !== false && values["southAfricaOnly"] !== "false";
  return {
    category, status, closing, page,
    location: clean(values["location"]).slice(0, 100),
    country: clean(values["country"]).slice(0, 100),
    search: clean(values["search"]).slice(0, 120),
    southAfricaOnly,
    savedOnly: values["savedOnly"] === true || values["savedOnly"] === "true",
  };
}

export interface CareerEntryLike {
  kind: string;
  confirmed_data: unknown;
}

export interface OpportunityLike {
  title: string;
  description: string | null;
  eligibility_criteria: string | null;
  application_requirements: string | null;
  location?: string | null;
  provider_name?: string | null;
  attribution_name?: string | null;
  category?: string | null;
  source_url?: string | null;
  application_url?: string | null;
  salary_text?: string | null;
  employment_type?: string | null;
  opens_at?: string | null;
  closes_at?: string | null;
  remote?: boolean | null;
  opportunity_scope?: string | null;
  location_restrictions: string[] | null;
  south_africa_eligibility: string;
}

export interface LocationFacets {
  countries: string[];
  areas: Record<string, string[]>;
}

export interface RequirementResult {
  text: string;
  met: boolean | null;
  matched: string[];
  reason: string;
}

export interface OpportunityMatch {
  status: MatchStatus;
  mandatory: RequirementResult[];
  preferred: RequirementResult[];
  matched: string[];
  missing: string[];
  unmet: string[];
  explanation: string;
}

type Data = Record<string, string>;
type Entry = { kind: string; data: Data; text: string; label: string };
type Requirement = { text: string; preferred: boolean };

interface Profile {
  all: Entry[];
  education: Entry[];
  results: Entry[];
  skills: Entry[];
  experience: Entry[];
  personal: Entry[];
  location: string;
  evidenceText: string;
  licenceText: string;
}

const clean = (value: unknown) => typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
const normal = (value: unknown) => clean(value).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const unique = <T,>(items: T[]) => [...new Set(items)];

const SOUTH_AFRICA_PROVINCES = [
  "Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo",
  "Mpumalanga", "North West", "Northern Cape", "Western Cape",
];
const isGreenLevel = (opportunity: OpportunityLike) => /green\s*level/i.test(opportunity.attribution_name || "");
const isSouthAfricaLabel = (value: string) => /^(?:south africa|south african|za)$/i.test(value.trim());
const canonicalCountryLabel = (value: string) => {
  const key = normal(value);
  if (["united states", "united states of america", "usa", "us", "u s"].includes(key)) return "United States";
  if (["united kingdom", "uk", "great britain", "gb"].includes(key)) return "United Kingdom";
  if (isSouthAfricaLabel(value)) return "South Africa";
  return clean(value);
};
const splitLocationTerms = (value: string) => value.split(/\s*(?:,|;|\||\/)\s*|\s+[–—-]\s+/)
  .map((item) => clean(item.replace(/\bonly\b/gi, ""))).filter(Boolean);
const isNonPlaceLabel = (value: string) => /^(?:remote|hybrid|on[ -]?site|worldwide|anywhere|various|not stated|flexible|state of|province of|country of)$/i.test(value.trim());

function exactPlaceMatch(haystack: string, needle: string) {
  const source = ` ${normal(haystack)} `;
  const target = ` ${normal(needle)} `;
  return source.includes(target) && target.trim().length > 0;
}

function locationCountryLabels(opportunity: OpportunityLike) {
  const labels = (opportunity.location_restrictions || []).flatMap(splitLocationTerms)
    .filter((value) => !isNonPlaceLabel(value)).map(canonicalCountryLabel);
  if (opportunity.south_africa_eligibility === "in_south_africa") labels.push("South Africa");
  if (exactPlaceMatch(opportunity.location || "", "South Africa")) labels.push("South Africa");
  return unique(labels);
}

/** Build selectable locations only from source-provided locations and restriction fields. */
export function buildLocationFacets(opportunities: OpportunityLike[]): LocationFacets {
  const countries = new Set<string>(["South Africa"]);
  opportunities.forEach((opportunity) => locationCountryLabels(opportunity).forEach((country) => countries.add(country)));
  const countryList = [...countries].sort((a, b) => a === "South Africa" ? -1 : b === "South Africa" ? 1 : a.localeCompare(b));
  const areas: Record<string, string[]> = {};

  countryList.forEach((country) => {
    const values = new Map<string, string>();
    if (country === "South Africa") SOUTH_AFRICA_PROVINCES.forEach((province) => values.set(normal(province), province));
    opportunities.forEach((opportunity) => {
      const sourceCountries = locationCountryLabels(opportunity);
      const appearsInLocation = exactPlaceMatch(opportunity.location || "", country);
      const isSouthAfricanLocation = country === "South Africa" && opportunity.south_africa_eligibility === "in_south_africa";
      if (!sourceCountries.some((value) => normal(value) === normal(country)) && !appearsInLocation && !isSouthAfricanLocation) return;
      splitLocationTerms(opportunity.location || "").forEach((term) => {
        if (isNonPlaceLabel(term) || isSouthAfricaLabel(term) || sourceCountries.some((value) => normal(value) === normal(canonicalCountryLabel(term)))) return;
        if (/^remote\b/i.test(term)) return;
        values.set(normal(term), term);
      });
    });
    areas[country] = [...values.values()].sort((a, b) => {
      if (country === "South Africa") {
        const ai = SOUTH_AFRICA_PROVINCES.findIndex((province) => normal(province) === normal(a));
        const bi = SOUTH_AFRICA_PROVINCES.findIndex((province) => normal(province) === normal(b));
        if (ai !== -1 || bi !== -1) return ai === -1 ? 1 : bi === -1 ? -1 : ai - bi;
      }
      return a.localeCompare(b);
    });
  });

  return { countries: countryList, areas };
}

/** Eligibility for South African results is source-based; job/employer location alone is insufficient. */
export function assessSouthAfricaEligibility(opportunity: OpportunityLike): SouthAfricaEligibilityStatus {
  const sourceText = [opportunity.eligibility_criteria, opportunity.application_requirements, opportunity.description].filter(Boolean).join(" ");
  const excludesSouthAfrica = /(?:south afric(?:a|an|ans?)).{0,100}(?:not eligible|ineligible|cannot apply|may not apply|not accepted|not considered|excluded|not available)|(?:excluding|except|not for)\s+(?:applicants? from\s+)?south africa\b/i.test(sourceText);
  if (excludesSouthAfrica) return "restricted";
  const greenLevelLocation = isGreenLevel(opportunity);
  const restrictedCountries = (opportunity.location_restrictions || []).flatMap(splitLocationTerms);
  const confirmsSouthAfrica = /\bsouth african (?:citizens?|residents?|applicants?)\s+(?:are\s+)?(?:eligible|accepted|welcome|allowed|may apply|can apply|only)\b|\b(?:citizens?|residents?|applicants?)\s+(?:from|based in|of) south africa\s+(?:are\s+)?(?:eligible|accepted|welcome|allowed|may apply|can apply)\b|\b(?:open|available|accepting|welcomes?)\s+to\s+(?:south african (?:citizens?|residents?|applicants?)|applicants? from south africa)\b|\b(?:must be|only)\s+(?:a\s+)?south african (?:citizen|resident)\b/i.test(sourceText);
  const confirmsWorldwide = /\b(?:applicants?|candidates?)\s+(?:from anywhere in the world|worldwide)\s+(?:may|can)\s+apply\b|\b(?:open to|accepting|welcomes?|available to)\s+(?:applicants?|candidates?)\s+(?:worldwide|from any country|from anywhere in the world)\b|\b(?:open to|accepting|welcomes?)\s+(?:applicants? from )?all (?:countries|nationalities)\b|\bopen to applicants? of all nationalities\b|\bapplicants? of all nationalities\s+(?:may|can)\s+apply\b|\b(?:apply|work remotely)\s+from any (?:country|where in the world)\b/i.test(sourceText);
  const confirmsOpen = confirmsSouthAfrica || confirmsWorldwide;

  if (!greenLevelLocation) {
    const explicitlyOpen = opportunity.south_africa_eligibility === "open_to_south_africa"
      || restrictedCountries.some((country) => isSouthAfricaLabel(country));
    if (explicitlyOpen) return "open";
    const structuredRestriction = restrictedCountries.length > 0 || opportunity.south_africa_eligibility === "restricted_elsewhere";
    if (structuredRestriction) return confirmsOpen ? "unverified" : "restricted";
  }
  if (confirmsOpen) return "open";
  if (opportunity.south_africa_eligibility === "in_south_africa") return "location_only";
  return "unverified";
}

export function matchesLocationFilters(opportunity: OpportunityLike, country: string, area: string) {
  if (country) {
    const sourceCountries = locationCountryLabels(opportunity);
    const found = sourceCountries.some((value) => normal(value) === normal(country))
      || exactPlaceMatch(opportunity.location || "", country)
      || (normal(country) === "south africa" && opportunity.south_africa_eligibility === "in_south_africa");
    if (!found) return false;
  }
  return !area || exactPlaceMatch(opportunity.location || "", area);
}

/** Every search term must appear somewhere in the collected source record. */
export function matchesOpportunitySearch(opportunity: OpportunityLike, query: string) {
  const terms = normal(query).split(" ").filter(Boolean);
  if (!terms.length) return true;
  const sourceText = normal([
    opportunity.title, opportunity.provider_name, opportunity.description, opportunity.category,
    opportunity.location, opportunity.location_restrictions?.join(" "), opportunity.eligibility_criteria,
    opportunity.application_requirements, opportunity.attribution_name, opportunity.source_url,
    opportunity.application_url, opportunity.salary_text, opportunity.employment_type,
    opportunity.opens_at, opportunity.closes_at, opportunity.remote ? "remote" : "",
    opportunity.opportunity_scope,
  ].filter(Boolean).join(" "));
  return terms.every((term) => sourceText.includes(term));
}

function asData(value: unknown): Data {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clean(item)]).filter(([, item]) => item));
}

function labelFor(kind: string, data: Data): string {
  const first = kind === "education" ? data["level"] : kind === "qualification" ? data["title"]
    : kind === "result" ? data["subject"] : kind === "skill" ? data["name"]
      : kind === "experience" ? data["role"] : data["full_name"] || data["headline"];
  const second = kind === "education" ? data["institution"] : kind === "qualification" ? data["issuer"]
    : kind === "result" ? data["grade"] : kind === "experience" ? data["employer"] : "";
  return [first, second].filter(Boolean).join(" — ") || "Confirmed profile detail";
}

/** Only confirmed column data enters matching. Drafts, files and identity documents are not read. */
export function confirmedProfile(entries: CareerEntryLike[]): Profile {
  const all = entries.filter((entry) => entry.confirmed_data && typeof entry.confirmed_data === "object").map((entry) => {
    const data = asData(entry.confirmed_data);
    return { kind: entry.kind, data, text: normal(Object.values(data).join(" ")), label: labelFor(entry.kind, data) };
  });
  const byKind = (...kinds: string[]) => all.filter((entry) => kinds.includes(entry.kind));
  const education = byKind("education", "qualification");
  const results = byKind("result");
  const skills = byKind("skill");
  const experience = byKind("experience");
  const personal = byKind("personal");
  const evidence = [...education, ...results, ...skills, ...experience];
  return {
    all, education, results, skills, experience, personal,
    location: personal.map((entry) => entry.data["location"] || "").find(Boolean) || "",
    evidenceText: normal(evidence.map((entry) => Object.values(entry.data).join(" ")).join(" ")),
    licenceText: normal([...education, ...skills].map((entry) => Object.values(entry.data).join(" ")).join(" ")),
  };
}

const MANDATORY_HEADING = /minimum requirements?|requirements?|qualifications?|what you(?:'|’)ll need|what you(?:'|’)ll bring|what you need|what we(?:'|’)re looking for|experience and skills|skills and experience|essential criteria|candidate requirements?|success profile|about you/i;
const PREFERRED_HEADING = /preferred(?: qualifications| requirements)?|nice to have|advantageous|desirable|bonus/i;
const OTHER_HEADING = /responsibilities?|duties|key performance areas|what you(?:'|’)ll do|about (?:us|the role|the company)|role description|job description|benefits?|salary|how to apply|application process|about this job/i;

function splitCandidates(text: string): string[] {
  return text.replace(/[•▪]/g, "\n").replace(/\s+[-–]\s+(?=[A-Z0-9])/g, "\n")
    .split(/\n+|(?<=[.!?;])\s+/).map((part) => clean(part.replace(/^[-–*]\s*/, ""))).filter((part) => part.length > 2 && part.length <= 600);
}

function sectionRequirements(text: string): Requirement[] {
  const heading = /(?:minimum requirements?|preferred(?: qualifications| requirements)?|requirements?|qualifications?|what you(?:'|’)ll need|what you(?:'|’)ll bring|what you need|what we(?:'|’)re looking for|experience and skills|skills and experience|essential criteria|candidate requirements?|success profile|about you|nice to have|advantageous|desirable|bonus|responsibilities?|duties|key performance areas|what you(?:'|’)ll do|about (?:us|the role|the company)|role description|job description|benefits?|salary|how to apply|application process|about this job)\s*[:\-–]?/gi;
  const matches = [...text.matchAll(heading)];
  const output: Requirement[] = [];
  matches.forEach((match, index) => {
    const title = match[0];
    const preferred = PREFERRED_HEADING.test(title);
    if (!preferred && !MANDATORY_HEADING.test(title)) return;
    const start = (match.index ?? 0) + title.length;
    const end = matches[index + 1]?.index ?? text.length;
    const body = text.slice(start, end);
    for (const candidate of splitCandidates(body)) output.push({ text: candidate, preferred });
  });
  return output;
}

function extractRequirements(opportunity: OpportunityLike): Requirement[] {
  const explicit = [opportunity.eligibility_criteria, opportunity.application_requirements].filter((value): value is string => !!value);
  const requirements: Requirement[] = explicit.flatMap((text) => splitCandidates(text).map((candidate) => ({
    text: candidate,
    preferred: PREFERRED_HEADING.test(candidate),
  })));
  const description = opportunity.description || "";
  requirements.push(...sectionRequirements(description));
  for (const candidate of splitCandidates(description)) {
    const applicantRequirement = /\b(?:applicants?|candidates?)\b.{0,100}\b(?:must|required|need|should have|eligible|only)\b/i.test(candidate);
    const eligibilityRequirement = /\b(?:citizenship|citizen|resident|residency|reside|work authori[sz]ation|right to work|visa|based|located|licen[cs]e)\b/i.test(candidate)
      && /\b(?:must|required|mandatory|essential|only|eligible|authori[sz]ed)\b/i.test(candidate);
    if (applicantRequirement || eligibilityRequirement) {
      requirements.push({ text: candidate, preferred: PREFERRED_HEADING.test(candidate) });
    }
  }
  const seen = new Set<string>();
  return requirements.filter(({ text }) => {
    const key = normal(text);
    if (!key || seen.has(key) || /^(?:see|as per) (?:the )?(?:advert|description)/i.test(text)) return false;
    // An explicit waiver is not turned into a requirement.
    if (/\b(?:no|without) (?:a )?(?:matric|degree|diploma|qualification)\b|\b(?:matric|degree|diploma|qualification) (?:is )?not required\b/i.test(text)) return false;
    seen.add(key);
    return true;
  });
}

const SA = /\b(?:south africa|polokwane|limpopo|gauteng|johannesburg|pretoria|sandton|cape town|durban|kwazulu natal|mpumalanga|bloemfontein|port elizabeth|gqeberha|east london|north west|free state|northern cape|western cape|eastern cape)\b/i;

function locationRequirement(opportunity: OpportunityLike): Requirement | null {
  // Green Level exposes the job's country, not a confirmed applicant-eligibility restriction.
  const restrictions = isGreenLevel(opportunity) ? [] : opportunity.location_restrictions || [];
  if (restrictions.length) return { text: `Location eligibility: ${restrictions.join(", ")}`, preferred: false };
  if (!isGreenLevel(opportunity) && opportunity.south_africa_eligibility === "restricted_elsewhere") {
    return { text: "The source states a location restriction outside South Africa", preferred: false };
  }
  return null;
}

function evaluateLocation(text: string, profile: Profile, restrictions: string[]): RequirementResult {
  const location = clean(profile.location);
  const matched = location ? [`Confirmed location: ${location}`] : [];
  if (!location) return { text, met: null, matched: [], reason: "Your confirmed profile has no location to check against this restriction." };
  const allowed = restrictions.some((country) => normal(location).includes(normal(country)) || (normal(country) === "za" && SA.test(location)));
  const southAfrican = SA.test(location) && !restrictions.some((country) => normal(location).includes(normal(country)) && !/south africa|^za$/i.test(country));
  const met = allowed || (restrictions.some((country) => /south africa|^za$/i.test(country)) && SA.test(location))
    ? true : restrictions.length ? false : southAfrican ? false : null;
  return { text, met, matched: met ? matched : [], reason: met ? "Your confirmed location fits the stated restriction."
    : met === false ? "Your confirmed location does not fit the source's stated country restriction."
      : "The source does not state enough location detail to confirm this requirement." };
}

function requiredYears(text: string): number | null {
  const match = text.match(/(?:at least|minimum(?: of)?|min\.?|minimum of)?\s*(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\b/i);
  return match?.[1] ? Number(match[1]) : null;
}

function experienceIntervals(profile: Profile, now: Date): { start: number; end: number }[] {
  const intervals: { start: number; end: number }[] = [];
  for (const entry of profile.experience) {
    const period = entry.data["period"] || "";
    const years = period.match(/\b(?:19|20)\d{2}\b/g)?.map(Number) || [];
    if (!years.length) continue;
    const start = Date.UTC(years[0]!, 0, 1);
    const present = /present|current|to date/i.test(period);
    if (years.length < 2 && !present) continue; // one year alone does not establish a duration
    const end = present ? now.getTime() : Date.UTC(years[1]!, 11, 31);
    if (end >= start) intervals.push({ start, end });
  }
  return intervals.sort((a, b) => a.start - b.start);
}

function experienceYears(profile: Profile, now: Date): number | null {
  const intervals = experienceIntervals(profile, now);
  if (!intervals.length) return null;
  const merged: { start: number; end: number }[] = [];
  for (const interval of intervals) {
    const prior = merged.at(-1);
    if (prior && interval.start <= prior.end) prior.end = Math.max(prior.end, interval.end);
    else merged.push({ ...interval });
  }
  return merged.reduce((total, interval) => total + (interval.end - interval.start) / (365.25 * 86400000), 0);
}

function evaluateExperience(text: string, years: number, profile: Profile, now: Date): RequirementResult {
  const actual = experienceYears(profile, now);
  if (actual === null) return { text, met: null, matched: [], reason: "No confirmed employment dates establish whether you meet this experience requirement." };
  const met = actual >= years;
  return { text, met, matched: met ? profile.experience.map((entry) => entry.label) : [], reason: met
    ? `Your confirmed employment dates provide about ${actual.toFixed(1)} years of experience.`
    : `Your confirmed employment dates provide about ${actual.toFixed(1)} years; the source asks for ${years}.` };
}

const RANK = { matric: 1, certificate: 2, diploma: 3, bachelor: 4, honours: 5, master: 6, doctorate: 7 } as const;

function educationRank(text: string): number | null {
  const value = normal(text);
  if (/phd|doctorate|doctoral/.test(value)) return RANK.doctorate;
  if (/masters?|msc|mcom|mba/.test(value)) return RANK.master;
  if (/honours|postgraduate diploma|nqf 8/.test(value)) return RANK.honours;
  if (/bachelor|bachelors|bcom|bsc|beng|btech|undergraduate degree|\bdegree\b|nqf 7/.test(value)) return RANK.bachelor;
  if (/diploma|national diploma|nqf 6/.test(value)) return RANK.diploma;
  if (/matric|grade 12|national senior certificate|\bnsc\b|nqf 4/.test(value)) return RANK.matric;
  if (/higher certificate|\bcertificate\b|nqf 5/.test(value)) return RANK.certificate;
  return null;
}

function requirementRank(text: string): number | null {
  const value = normal(text);
  const ranks: number[] = [];
  if (/matric|grade 12|national senior certificate|\bnsc\b|nqf 4/.test(value)) ranks.push(RANK.matric);
  if (/(?:higher )?certificate|nqf 5/.test(value.replace(/national senior certificate/g, ""))) ranks.push(RANK.certificate);
  if (/diploma|nqf 6/.test(value)) ranks.push(RANK.diploma);
  if (/bachelor|\bdegree\b|bcom|bsc|beng|btech|nqf 7/.test(value)) ranks.push(RANK.bachelor);
  if (/honours|postgraduate|nqf 8/.test(value)) ranks.push(RANK.honours);
  if (/masters?|mba|nqf 9/.test(value)) ranks.push(RANK.master);
  if (/phd|doctorate|doctoral|nqf 10/.test(value)) ranks.push(RANK.doctorate);
  return ranks.length ? Math.min(...ranks) : null;
}

const FIELDS = ["information technology", "software development", "computer science", "information systems", "engineering", "accounting", "finance", "education", "teaching", "nursing", "marketing", "human resources", "business administration", "communications", "agriculture", "environmental science"];

function requiredField(text: string): string | null {
  const value = normal(text);
  return FIELDS.find((field) => value.includes(field)) || null;
}

function evaluateEducation(text: string, rank: number, profile: Profile): RequirementResult {
  const field = requiredField(text);
  const qualifying = profile.education.filter((entry) => {
    const entryRank = educationRank(`${entry.data["level"] || ""} ${entry.data["title"] || ""}`);
    return entryRank !== null && entryRank >= rank;
  });
  if (!qualifying.length) {
    const met = profile.education.length ? false : null;
    return { text, met, matched: [], reason: met === false
      ? "Your confirmed education does not include the stated qualification level."
      : "No confirmed qualification establishes this requirement. Missing information is not treated as a rejection by itself." };
  }
  if (field) {
    const fieldMatch = qualifying.find((entry) => entry.text.includes(field));
    const modules = profile.results.filter((entry) => entry.text.includes(field));
    if (!fieldMatch && !modules.length) return { text, met: null, matched: qualifying.map((entry) => entry.label), reason: `Your qualification level matches, but ${field} is not confirmed as its field or specialisation.` };
    const matched = unique([fieldMatch?.label || qualifying[0]!.label, ...modules.map((entry) => entry.label)]);
    return { text, met: true, matched, reason: `Confirmed qualification and specialisation: ${matched.join("; ")}.` };
  }
  return { text, met: true, matched: qualifying.map((entry) => entry.label), reason: `Confirmed qualification: ${qualifying.map((entry) => entry.label).join("; ")}.` };
}

function evaluateLicence(text: string, profile: Profile): RequirementResult {
  const required = normal(text).match(/\bcode (8|10|14|eb|c1)\b/)?.[1] || null;
  const hasLicence = /driver(?: s|s)? licen|driving licen|\bcode (8|10|14|eb|c1)\b/.test(profile.licenceText);
  const hasCode = required ? new RegExp(`\\bcode ${required}\\b`).test(profile.licenceText) : hasLicence;
  const met = hasCode ? true : hasLicence && required ? false : null;
  const evidence = [...profile.education, ...profile.skills].filter((entry) => /driver|driving|\bcode (8|10|14|eb|c1)\b/.test(entry.text)).map((entry) => entry.label);
  return { text, met, matched: met ? evidence : [], reason: met ? `Confirmed driving credential: ${evidence.join("; ")}.`
    : met === false ? `Your confirmed driving credential does not state Code ${required}.`
      : "No confirmed driving credential establishes this requirement." };
}

const SKILLS: [string, RegExp][] = [
  ["JavaScript", /javascript/i], ["TypeScript", /typescript/i], ["Python", /\bpython\b/i], ["Java", /\bjava\b/i],
  ["PHP", /\bphp\b/i], ["SQL", /\bsql\b/i], ["HTML", /\bhtml\b/i], ["CSS", /\bcss\b/i], ["React", /\breact\b/i],
  ["Node.js", /\bnode(?:\.js|js)\b/i], ["Excel", /\bexcel\b/i], ["Word", /\b(?:ms |microsoft )?word\b/i],
  ["PowerPoint", /powerpoint/i], ["Communication", /communication/i], ["Teamwork", /team ?work/i],
  ["Customer service", /customer (?:service|support)/i], ["Project management", /project management/i],
  ["Data analysis", /data analys/i], ["Accounting", /accounting/i], ["Bookkeeping", /bookkeeping/i],
  ["Sales", /\bsales\b/i], ["Marketing", /marketing/i], ["Software development", /software development/i],
  ["Teaching", /teaching/i], ["Nursing", /nursing/i], ["Welding", /welding/i], ["Plumbing", /plumbing/i],
];

function evaluateSkills(text: string, profile: Profile): RequirementResult | null {
  const terms = SKILLS.filter(([, pattern]) => pattern.test(text));
  if (!terms.length) return null;
  const matches = terms.filter(([, pattern]) => pattern.test(profile.evidenceText));
  const alternative = /\bor\b/i.test(text) && !/\band\b/i.test(text);
  const met = matches.length > 0 && (alternative || matches.length === terms.length) ? true : null;
  const evidence = profile.all.filter((entry) => entry.kind !== "personal" && matches.some(([, pattern]) => pattern.test(entry.text))).map((entry) => entry.label);
  return { text, met, matched: met ? unique(evidence) : [], reason: met
    ? `Confirmed in your education, results, skills or experience: ${matches.map(([name]) => name).join(", ")}.`
    : "This skill or knowledge requirement is not confirmed in your profile; it is not treated as a rejection by itself." };
}

function evaluateGeneric(text: string, profile: Profile): RequirementResult {
  const cue = text.match(/(?:experience (?:with|in)|knowledge of|proficien\w+ (?:with|in)|skills? (?:in|with)|ability to)\s+([^.!?;]+)/i)?.[1];
  const words = normal(cue || "").split(" ").filter((word) => word.length > 2 && !/^(?:and|with|the|for|you|your|their|use|using|ability|strong|good|excellent)$/.test(word));
  if (words.length) {
    const covered = words.filter((word) => profile.evidenceText.includes(word));
    if (covered.length === words.length || (words.length > 2 && covered.length / words.length >= 0.8)) {
      const evidence = profile.all.filter((entry) => entry.kind !== "personal" && covered.some((word) => entry.text.includes(word))).map((entry) => entry.label);
      return { text, met: true, matched: unique(evidence), reason: "Confirmed by related wording in your profile." };
    }
  }
  return { text, met: null, matched: [], reason: "The source wording cannot be confirmed automatically from your profile. Review it before applying." };
}

function evaluateCountryEligibility(text: string): RequirementResult {
  const explicitlyExcluded = /(?:south afric(?:a|an|ans?)).{0,100}(?:not eligible|ineligible|cannot apply|may not apply|not accepted|not considered|excluded|not available)|(?:excluding|except|not for)\s+(?:applicants? from\s+)?south africa\b/i.test(text);
  if (explicitlyExcluded) {
    return { text, met: false, matched: [], reason: "The advert explicitly excludes South African applicants." };
  }
  return {
    text,
    met: null,
    matched: [],
    reason: "Your profile does not confirm the nationality, residency or work authorisation stated by the source.",
  };
}

function evaluate(requirement: Requirement, opportunity: OpportunityLike, profile: Profile, now: Date): RequirementResult {
  const text = requirement.text;
  if (/\b(?:citizenship|citizen|resident|residency|nationality|work authori[sz]ation|right to work|visa)\b/i.test(text)) {
    return evaluateCountryEligibility(text);
  }
  if (text.startsWith("Location eligibility:") || text.startsWith("The source states a location restriction")) {
    return evaluateLocation(text, profile, opportunity.location_restrictions || []);
  }
  const locationCue = text.match(/(?:must|required to|applicants? must)\s+(?:be\s+)?(?:based|located|resident|reside)\s+in\s+([^.!?;,]+)/i);
  if (locationCue?.[1]) return evaluateLocation(text, profile, [locationCue[1]]);
  const years = requiredYears(text);
  if (years !== null && /experience|work(?:ing)?|employment/i.test(text)) return evaluateExperience(text, years, profile, now);
  if (/driver(?:'s|s)? licen|driving licen|\bcode (?:8|10|14|eb|c1)\b/i.test(text)) return evaluateLicence(text, profile);
  const rank = requirementRank(text);
  if (rank !== null) return evaluateEducation(text, rank, profile);
  return evaluateSkills(text, profile) || evaluateGeneric(text, profile);
}

export function matchOpportunity(opportunity: OpportunityLike, profile: Profile, now = new Date()): OpportunityMatch {
  const location = locationRequirement(opportunity);
  const requirements = [...(location ? [location] : []), ...extractRequirements(opportunity)];
  const mandatory = requirements.filter((item) => !item.preferred).map((item) => evaluate(item, opportunity, profile, now));
  const preferred = requirements.filter((item) => item.preferred).map((item) => evaluate(item, opportunity, profile, now));
  const status: MatchStatus = mandatory.some((item) => item.met === false) ? "not_eligible"
    : mandatory.length > 0 && mandatory.every((item) => item.met === true) ? "eligible" : "potential";
  const explanation = status === "not_eligible" ? "At least one stated mandatory requirement is not met by your confirmed profile."
    : status === "eligible" ? "All mandatory requirements identified in the source are met by your confirmed profile."
      : mandatory.length ? "Some mandatory requirements are unclear or not confirmed. Missing information has not caused a rejection."
        : "The source does not state enough mandatory requirements to confirm eligibility.";
  return {
    status, mandatory, preferred,
    matched: unique([...mandatory, ...preferred].flatMap((item) => item.matched)),
    missing: mandatory.filter((item) => item.met === null).map((item) => item.text),
    unmet: mandatory.filter((item) => item.met === false).map((item) => item.text),
    explanation,
  };
}
