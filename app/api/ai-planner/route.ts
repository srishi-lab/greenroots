import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/provider";
import type { AIProvider, AITextRequest } from "@/lib/ai/types";

export const runtime = "nodejs";
export const maxDuration = 240;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const allowedPlants = [
  "Mango",
  "Guava",
  "Lemon",
  "Neem",
  "Arjun",
  "Amaltas",
  "Areca Palm",
  "Croton",
  "Snake Plant",
  "Hibiscus",
  "Bougainvillea",
  "Marigold",
 ] as const;

const preferencePlants: Record<string, readonly string[]> = {
  "Fruit Trees": ["Mango", "Guava", "Lemon"],
  "Shade Trees": ["Neem", "Arjun", "Amaltas"],
  "Decorative Plants": ["Areca Palm", "Croton", "Snake Plant"],
  "Flowering Plants": ["Hibiscus", "Bougainvillea", "Marigold"],
  "Mixed Garden": allowedPlants,
};

function isGenericReason(reason: string): boolean {
  const value = reason.toLowerCase().replace(/\s+/g, " ").trim();
  if (value.length < 45) return true;
  const listedNames = allowedPlants.filter((name) =>
    value.includes(name.toLowerCase()),
  );
  return listedNames.length >= 2 ||
    /^(mango|guava|lemon|neem|arjun|amaltas|areca palm|croton|snake plant|hibiscus|bougainvillea|marigold)(\s*,|\s+and\s+)/i.test(value);
}

function canonicalPlant(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase().replace(/\s+/g, " ");
  return allowedPlants.find((plant) => plant.toLowerCase() === normalized) ?? null;
}

function mentionsUnsupportedPlant(value: string, selectedPlants: string[]): boolean {
  const normalized = value.toLowerCase();
  return allowedPlants.some(
    (plant) =>
      normalized.includes(plant.toLowerCase()) &&
      !selectedPlants.includes(plant),
  );
}

function canonicalPreference(value: string): string {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, " ");
  return Object.keys(preferencePlants).find(
    (key) => key.toLowerCase() === normalized,
  ) ?? "";
}

function reasonFallback(plant: string, preference: string): string {
  const plantContext: Record<string, string> = {
    Mango: "Mango is a warm-climate fruit tree that can become large. Consider it only where there is ample room for its mature canopy and roots, with cultivar and spacing confirmed locally.",
    Guava: "Guava can be managed as a fruit tree and may be more compact than mango, but cultivar, pruning, drainage and local disease pressure still need checking.",
    Lemon: "Lemon is a citrus option for a sunny garden or suitable large container. Confirm drainage, local citrus health conditions and protection from unsuitable weather.",
    Neem: "Neem is a substantial shade tree suited to warm regions, so it should be considered only where its mature size and distance from infrastructure can be accommodated.",
    Arjun: "Arjun can become a large tree and is often associated with moist sites; verify local soil moisture, drainage and available mature-tree space before selecting it.",
    Amaltas: "Amaltas is a flowering ornamental tree that needs an appropriate open position; confirm mature spread, sunlight and seasonal water availability locally.",
    "Areca Palm": "Areca palm is primarily an ornamental clumping palm, not a field fruit or shade tree. Check whether the intended site offers suitable light and moisture.",
    Croton: "Croton is a colourful foliage shrub rather than a canopy tree. It is more appropriate for a managed ornamental bed with suitable light and watering.",
    "Snake Plant": "Snake plant is a compact foliage ornamental usually suited to containers or protected garden edges, not as a field tree.",
    Hibiscus: "Hibiscus is a flowering shrub that can suit a maintained garden bed where adequate light, water and pruning access are available.",
    Bougainvillea: "Bougainvillea is a vigorous flowering climber or shrub that needs a sunny position and suitable support or boundary space.",
    Marigold: "Marigold is a seasonal flowering plant suited to a maintained bed with sunlight and seasonal replanting rather than permanent tree planting.",
  };
  return `${plantContext[plant] ?? `${plant} is in the supported ${preference.toLowerCase()} category.`} The photograph alone cannot confirm soil, drainage or daily sunlight; verify these on site before planting.`;
}

type JsonObject = Record<string, unknown>;

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

type ClimateContext = {
  status: "available" | "unavailable";
  resolvedLocation?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  current?: {
    temperatureC: number | null;
    apparentTemperatureC: number | null;
    precipitationMm: number | null;
    relativeHumidityPercent: number | null;
  };
  next7Days?: {
    date: string;
    maxTemperatureC: number | null;
    minTemperatureC: number | null;
    precipitationMm: number | null;
  }[];
  note: string;
};

function parseJSON(text: string): JsonObject {
  const cleaned = text
    .replace(/```(?:json)?/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    const parsed: unknown = JSON.parse(cleaned);
    if (!isJsonObject(parsed)) throw new Error("The AI response was not a JSON object.");
    return parsed;
  } catch {
    const start = cleaned.indexOf("{");
    if (start < 0) throw new Error("The AI did not return a JSON object.");

    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = start; i < cleaned.length; i++) {
      const char = cleaned[i];

      if (inString) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') inString = false;
        continue;
      }

      if (char === '"') inString = true;
      else if (char === "{") depth++;
      else if (char === "}") {
        depth--;
        if (depth === 0) {
          const parsed: unknown = JSON.parse(cleaned.slice(start, i + 1));
          if (!isJsonObject(parsed)) throw new Error("The AI response was not a JSON object.");
          return parsed;
        }
      }
    }
    throw new Error("The AI response contained incomplete JSON.");
  }
}


async function generateJsonWithRetry(
  provider: AIProvider,
  request: AITextRequest,
  stage: string,
) {
  const firstResponse = await provider.generateText(request);
  try {
    return { data: parseJSON(firstResponse.content), response: firstResponse };
  } catch (firstError) {
    console.warn(
      `GreenRoots ${stage} returned invalid JSON; retrying once with a shorter output request.`,
      firstError,
    );

    const retryResponse = await provider.generateText({
      ...request,
      content: `${request.content}

IMPORTANT RETRY INSTRUCTION: Return a concise, complete, valid JSON object. Do not repeat items. Keep strings short, include every required key, close all braces and brackets, and output no markdown.`,
      maxTokens: Math.min(request.maxTokens, 1800),
      label: `${stage} compact retry`,
    });

    try {
      return { data: parseJSON(retryResponse.content), response: retryResponse };
    } catch (retryError) {
      console.error(
        `GreenRoots ${stage} still returned invalid JSON after retry.`,
        retryError,
      );
      throw new Error(
        `${stage} could not produce complete JSON after two attempts. Please retry; if this persists, inspect the AI provider output limit and server logs.`,
      );
    }
  }
}

function cleanRepeatedText(value: string, maxChars = 700): string {
  const trimmed = value.replace(/\s+/g, " ").trim();
  if (!trimmed) return "";

  // Some small local models repeat the same paragraph several times.
  // De-duplicate sentence-level content while preserving its first occurrence.
  const sentences = trimmed.match(/[^.!?]+[.!?]?/g) ?? [trimmed];
  const seen = new Set<string>();
  const uniqueSentences: string[] = [];

  for (const sentence of sentences) {
    const clean = sentence.trim();
    const key = clean.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!clean || !key || seen.has(key)) continue;
    seen.add(key);
    uniqueSentences.push(clean);
  }

  return uniqueSentences.join(" ").slice(0, maxChars).trim();
}

function isLeakedFieldLabel(value: string): boolean {
  const normalized = value.trim().replace(/[^a-zA-Z]/g, "").toLowerCase();
  return [
    "verifiedobservations",
    "missinginformation",
    "requiresonsiteverification",
    "regionalguidance",
    "visiblevegetation",
    "openareas",
    "lightEvidence".toLowerCase(),
    "assumptions",
  ].includes(normalized);
}

function isUnsupportedPhotoInference(value: string): boolean {
  return /\\b(late summer|early autumn|early fall|around\\s+\\d{1,2}\\s*(?:am|pm)|\\d{1,2}\\s*(?:am|pm)\\s+local time|dry soil|soil appears? (?:dry|wet|fertile|poor)|indicating (?:it is|the season is)|suggesting (?:the time|daily sunlight|sun hours))\\b/i.test(value);
}

function cleanStringArray(value: unknown, max = 10): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of value) {
    if (typeof item !== "string") continue;
    const clean = cleanRepeatedText(item);
    const key = clean.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!clean || !key || isLeakedFieldLabel(clean) || seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= max) break;
  }

  return result;
}

function textKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function removeSectionDuplicates(items: string[], previouslyUsed: Set<string>): string[] {
  const kept: string[] = [];
  for (const item of items) {
    const key = textKey(item);
    if (!key || previouslyUsed.has(key)) continue;
    previouslyUsed.add(key);
    kept.push(item);
  }
  return kept;
}

async function fetchJSON(url: string, timeoutMs = 9000): Promise<JsonObject> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: { "User-Agent": "GreenRoots-GardenPlanner/1.0" },
    });
    if (!response.ok)
      throw new Error(`External data request failed (${response.status}).`);
    const payload: unknown = await response.json();
    if (!isJsonObject(payload)) throw new Error("External data response had an invalid structure.");
    return payload;
  } finally {
    clearTimeout(timer);
  }
}

async function getClimateContext(location: string): Promise<ClimateContext> {
  try {
    const candidates = [
      location,
      location.split(",")[0]?.trim(),
      location.split(/\s+/)[0]?.trim(),
    ].filter(
      (value, index, all) => Boolean(value) && all.indexOf(value) === index,
    );

    let place: (JsonObject & { latitude: number; longitude: number }) | null = null;
    for (const candidate of candidates) {
      const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
      geoUrl.searchParams.set("name", candidate);
      geoUrl.searchParams.set("count", "5");
      geoUrl.searchParams.set("language", "en");
      geoUrl.searchParams.set("format", "json");

      const geo = await fetchJSON(geoUrl.toString());
      const results: unknown[] = Array.isArray(geo.results) ? geo.results : [];
      const match = results.find(
        (item): item is JsonObject & { latitude: number; longitude: number } =>
          isJsonObject(item) &&
          typeof item.latitude === "number" &&
          typeof item.longitude === "number",
      );
      place = match ?? null;
      if (place) break;
    }

    if (!place) throw new Error("Location could not be resolved.");

    const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
    weatherUrl.searchParams.set("latitude", String(place.latitude));
    weatherUrl.searchParams.set("longitude", String(place.longitude));
    weatherUrl.searchParams.set(
      "current",
      "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation",
    );
    weatherUrl.searchParams.set(
      "daily",
      "temperature_2m_max,temperature_2m_min,precipitation_sum",
    );
    weatherUrl.searchParams.set("forecast_days", "7");
    weatherUrl.searchParams.set("timezone", "auto");

    const weather = await fetchJSON(weatherUrl.toString());
    const current = isJsonObject(weather.current) ? weather.current : {};
    const daily = isJsonObject(weather.daily) ? weather.daily : {};
    const dates = Array.isArray(daily.time) ? daily.time : [];
    const maxTemperatures = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max : [];
    const minTemperatures = Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min : [];
    const precipitation = Array.isArray(daily.precipitation_sum) ? daily.precipitation_sum : [];
    const next7Days = dates
      .filter((date): date is string => typeof date === "string")
      .map((date, index) => ({
        date,
        maxTemperatureC: typeof maxTemperatures[index] === "number" ? maxTemperatures[index] as number : null,
        minTemperatureC: typeof minTemperatures[index] === "number" ? minTemperatures[index] as number : null,
        precipitationMm: typeof precipitation[index] === "number" ? precipitation[index] as number : null,
      }));

    return {
      status: "available",
      resolvedLocation: [place.name, place.admin1, place.country]
        .filter((part): part is string => typeof part === "string" && Boolean(part))
        .join(", "),
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: typeof weather.timezone === "string" ? weather.timezone : undefined,
      current: {
        temperatureC: typeof current.temperature_2m === "number" ? current.temperature_2m : null,
        apparentTemperatureC: typeof current.apparent_temperature === "number" ? current.apparent_temperature : null,
        precipitationMm: typeof current.precipitation === "number" ? current.precipitation : null,
        relativeHumidityPercent: typeof current.relative_humidity_2m === "number" ? current.relative_humidity_2m : null,
      },
      next7Days,
      note: "Live conditions and a seven-day forecast only; these are not long-term climate normals.",
    };
  } catch (error) {
    console.warn("GreenRoots climate lookup unavailable:", error);
    return {
      status: "unavailable",
      note: "Live location or weather data could not be retrieved. Do not invent weather or climate details.",
    };
  }
}

function normalizePlan(ai: JsonObject, location: string, preference: string, climate: ClimateContext) {
  if (!ai || typeof ai !== "object" || Array.isArray(ai)) {
    throw new Error("The garden-planning response had an invalid structure.");
  }

  const observations = cleanStringArray(ai.observations, 8)
    .filter((item) => !isUnsupportedPhotoInference(item));
  const candidates = Array.isArray(ai.plants) ? ai.plants : [];
  const rawReasons = Array.isArray(ai.reasons)
    ? ai.reasons.map((item: unknown) => typeof item === "string" ? cleanRepeatedText(item, 420) : "")
    : [];
  const usedSectionText = new Set(observations.map(textKey));
  const arrangementFromAI = removeSectionDuplicates(
    cleanStringArray(ai.arrangement, 8),
    usedSectionText,
  );
  const careFromAI = removeSectionDuplicates(
    cleanStringArray(ai.care, 10),
    usedSectionText,
  );
  const safety = removeSectionDuplicates(
    cleanStringArray(ai.safety, 8),
    usedSectionText,
  );
  const normalizedPreference = canonicalPreference(preference);
  const preferencePlantsForRequest = preferencePlants[normalizedPreference] ?? [];
  const verifiedObservations = cleanStringArray(ai.verifiedObservations, 10)
    .filter((item) => !isUnsupportedPhotoInference(item));
  const assumptions = cleanStringArray(ai.assumptions, 10);
  const missingInformation = cleanStringArray(ai.missingInformation, 10);
  const requiresOnSiteVerification = cleanStringArray(ai.requiresOnSiteVerification, 10);

  const plants: string[] = [];
  const reasons: string[] = [];
  candidates.forEach((candidate: unknown, index: number) => {
    const plant = canonicalPlant(candidate);
    if (plant && preferencePlantsForRequest.includes(plant) && !plants.includes(plant)) {
      const proposedReason = rawReasons[index] ?? "";
      plants.push(plant);
      reasons.push(
        proposedReason && !isGenericReason(proposedReason)
          ? proposedReason
          : reasonFallback(plant, normalizedPreference),
      );
    }
  });

  const reasonKeys = new Set<string>();
  for (let index = 0; index < reasons.length; index++) {
    const key = textKey(reasons[index]);
    if (reasonKeys.has(key)) {
      reasons[index] = reasonFallback(plants[index], normalizedPreference);
    }
    reasonKeys.add(textKey(reasons[index]));
  }

  const placements = Array.isArray(ai.placements)
    ? ai.placements
        .filter((item): item is JsonObject =>
          isJsonObject(item) &&
          typeof item.plant === "string" &&
          plants.includes(item.plant) &&
          typeof item.zone === "string" &&
          typeof item.position === "string",
        )
        .map((item) => ({
          plant: item.plant as string,
          zone: (item.zone as string).trim(),
          position: (item.position as string).trim(),
        }))
        .filter((item) =>
          item.zone &&
          item.position &&
          !/(\d+(?:[.,]\d+)?\s*(?:sq\.?\s*ft|square feet|m²|sqm|feet|ft|metres?|meters?))/i.test(`${item.zone} ${item.position}`)
        )
    : [];

  if (!observations.length) {
    throw new Error(
      "The AI did not provide useful observations about the photograph.",
    );
  }
  const confidenceInput = isJsonObject(ai.confidence) ? ai.confidence : {};
  const confidenceLevel = (value: unknown): "low" | "medium" | "high" =>
    value === "high" || value === "medium" ? value : "low";
  const confidence = {
    overall: confidenceLevel(confidenceInput.overall),
    imageAnalysis: confidenceLevel(confidenceInput.imageAnalysis),
    plantSuitability: confidenceLevel(confidenceInput.plantSuitability),
    placement: confidenceLevel(confidenceInput.placement),
  };

  const sunlight =
    typeof ai.sunlight === "string" && ai.sunlight.trim()
      ? ai.sunlight.trim()
      : "Sun exposure cannot be reliably measured from this photograph. Observe the area through the day before finalising plant positions.";

  const arrangement = arrangementFromAI.filter((item) => !mentionsUnsupportedPlant(item, plants)).length
    ? arrangementFromAI.filter((item) => !mentionsUnsupportedPlant(item, plants))
    : [
        plants.length
          ? `Plan separate provisional zones for ${plants.join(", ")} according to their different light, water and mature-size needs.`
          : "No plants passed the current suitability checks. Measure the usable area and record site conditions before choosing species.",
        "Mark existing trees, buildings, paths and overhead or underground utilities before deciding where planting could occur.",
        "Confirm mature size and actual spacing from reliable species guidance and on-site measurements; this photograph is not to scale.",
      ];
  const care = careFromAI.filter((item) => !mentionsUnsupportedPlant(item, plants)).length
    ? careFromAI.filter((item) => !mentionsUnsupportedPlant(item, plants))
    : plants.length
      ? [
          "Check soil texture, drainage and water availability at each intended planting location before planting.",
          `For ${plants.join(", ")}, obtain species-specific watering, pruning and establishment guidance from a local horticultural source.`,
          "Monitor newly planted specimens and adjust care to observed soil moisture and local weather rather than following a fixed schedule.",
        ]
      : [
          "No plant-specific care schedule is provided because no plants met the recommendation checks.",
          "Before requesting another plan, record soil texture, drainage, water availability and typical sunlight at the proposed planting area.",
        ];
  const finalSafety = safety.filter((item) => !mentionsUnsupportedPlant(item, plants)).length
    ? safety.filter((item) => !mentionsUnsupportedPlant(item, plants))
    : [
        "Check for overhead wires, underground utilities, foundations, drains and pathways before digging or selecting tree locations.",
        "Confirm mature plant size and root behaviour with a reliable local horticultural source before planting.",
      ];
  const finalPlacements = plants.map((plant) => {
    const supplied = placements.find((item) => item.plant === plant);
    return supplied ?? {
      plant,
      zone: "Provisional zone — confirm on site",
      position: "Choose a location only after checking available space, mature size, sunlight and underground/overhead infrastructure.",
    };
  });

  const regionalGuidance =
    typeof ai.regionalGuidance === "string" && ai.regionalGuidance.trim()
      ? ai.regionalGuidance.trim()
      : climate.status === "available"
        ? `Use the current conditions and short forecast for near-term planning only. Check local seasonal conditions and soil before planting in ${climate.resolvedLocation ?? location}.`
        : `Live weather data for ${location} was unavailable. Check local seasonal conditions, soil, drainage and water availability before planting.`;

  return {
    observations,
    verifiedObservations: verifiedObservations.length ? verifiedObservations : observations,
    assumptions,
    missingInformation,
    requiresOnSiteVerification,
    confidence,
    plants,
    reasons,
    placements: finalPlacements,
    arrangement,
    care,
    sunlight,
    safety: finalSafety,
    region:
      typeof ai.region === "string" && ai.region.trim()
        ? ai.region.trim()
        : (climate.resolvedLocation ??
          `${location} (typed by user; not independently verified)`),
    regionalGuidance,
  };
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");
    const location = String(formData.get("location") || "").trim();
    const space = String(formData.get("space") || "").trim();
    const preference = String(formData.get("preference") || "").trim();

    if (!(image instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a garden photograph." },
        { status: 400 },
      );
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(image.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG and WEBP images are supported." },
        { status: 400 },
      );
    }
    if (image.size === 0 || image.size > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 5 MB." },
        { status: 400 },
      );
    }
    if (!location || !space || !preference) {
      return NextResponse.json(
        { error: "Please complete all garden details." },
        { status: 400 },
      );
    }
    const normalizedPreference = canonicalPreference(preference);
    if (!normalizedPreference) {
      return NextResponse.json(
        { error: "Please select a supported plant preference." },
        { status: 400 },
      );
    }

    if (location.length > 160 || space.length > 100 || preference.length > 80) {
      return NextResponse.json(
        { error: "One or more garden details are too long." },
        { status: 400 },
      );
    }

    // Resolve the configured provider once for both AI stages.
    const aiProvider = getAIProvider();

    const base64Image = Buffer.from(await image.arrayBuffer()).toString(
      "base64",
    );

    // Step 1: vision-only analysis. Keep the requested output short and factual.
    const visionPrompt = `Inspect this photograph for GreenRoots. Return ONLY a compact valid JSON object with these keys:
{
  "visibleScene": "brief description limited to visible evidence",
  "visibleVegetation": ["vegetation that can actually be seen"],
  "openAreas": ["areas that visibly appear open; do not estimate dimensions"],
  "lightEvidence": "lighting visible at the moment the photo was taken, without inferring daily sun hours",
  "verifiedObservations": ["facts directly supported by visible pixels"],
  "assumptions": ["tentative interpretations, if any"],
  "missingInformation": ["important site facts that this photo cannot establish"],
  "requiresOnSiteVerification": ["checks needed before planting"]
}
Do not identify a plant species unless clearly recognisable. Do not recommend plants. Never infer season, month, clock time, soil dryness or soil type from colour, weather history, daily sunlight duration, sun direction, property use, boundaries, measurements, hidden pipes, foundations, drainage or other unseen features. A visible sun position does not reveal the local clock time. A brown field surface does not establish dry soil. Describe only directly visible pixels. Keep assumptions separate and label them as uncertain. Never output field names as observation text.`;

    const visionResult = await generateJsonWithRetry(
      aiProvider,
      {
        content: visionPrompt,
        image: base64Image,
        imageMimeType: image.type as "image/jpeg" | "image/png" | "image/webp",
        maxTokens: 900,
        label: "vision analysis",
      },
      "vision analysis",
    );
    const visionResponse = visionResult.response;
    const vision = visionResult.data;

    // Weather lookup is independent and non-fatal.
    const climate = await getClimateContext(location);

    // Step 2: text-only garden planning using the vision findings and user input.
    const planningPrompt = `You are GreenRoots, an evidence-conscious garden planning assistant. Produce a cautious, practical plan. Do not exaggerate certainty.

USER INPUT
Location: ${location}
Available space selected by user: ${space}
Plant preference: ${preference}

PHOTOGRAPH ANALYSIS
${JSON.stringify(vision)}

LIVE WEATHER CONTEXT
${JSON.stringify(climate)}

SUPPORTED PLANTS
${allowedPlants.join(", ")}

PLANT SELECTION
- Only select plants from the supported list.
- STRICT PREFERENCE FILTER: Fruit Trees = Mango, Guava, Lemon only; Shade Trees = Neem, Arjun, Amaltas only; Decorative Plants = Areca Palm, Croton, Snake Plant only; Flowering Plants = Hibiscus, Bougainvillea, Marigold only; Mixed Garden may consider all supported plants.
- Never include plants outside the selected preference category.
- Treat recommendations as provisional candidates, not guaranteed site approvals.
- Do not require a photograph to prove soil, drainage or daily sunlight. Instead, identify which candidates are broadly plausible for the stated region and space type, then state the missing checks as conditions.
- For a user-selected "Farm or open land" space, consider suitable candidates from the selected category when their broad regional suitability is defensible; do not reject every candidate merely because soil tests or exact measurements are unavailable.
- For Fruit Trees in a warm north Indian location such as Gorakhpur, assess Mango, Guava and Lemon individually as provisional candidates. Include only those for which you can give a credible, plant-specific rationale and clearly state the conditions that could rule them out. Do not automatically include all three.
- Reserve an empty plant list for cases where there is a genuine known conflict or no defensible candidate, not simply because normal site measurements are missing.
- Each arrangement, care and safety list item must contain distinct information. Do not repeat or paraphrase the same paragraph across sections.
- Evaluate broad regional suitability, mature size, canopy, root behaviour, sunlight needs, water needs and maintenance. State unknowns instead of pretending they are verified.
- Consider potential conflicts with buildings, foundations, pipes, overhead wires and pathways.
- Do not recommend large trees for balconies, terraces or cramped spaces.
- Recommend only plants with a defensible reason. Zero recommendations is acceptable when key constraints make selection irresponsible.
- Never make up botanical dimensions or root characteristics. If reliable detail is unavailable, state that it needs verification.
- Current weather and a seven-day forecast are short-term context, not long-term climate normals.

SPATIAL AND EVIDENCE RULES
- Never infer exact dimensions, distances, coordinates or scale from an ordinary photograph.
- Placement zones must be qualitative and provisional unless the user supplied measurements or a scaled plan.
- Never output labels such as "Large garden over 1500 sq ft" unless that exact measurement was supplied by the user. "Farm or open land" is a space type, not a measurement.
- A sunset photograph does not establish daily sunlight duration or the direction of the sun.
- Do not infer soil type, fertility, moisture or drainage from colour.
- Do not infer season, month or clock time from the sun position or image appearance.
- Never repeat JSON field names such as verifiedObservations as user-facing observation text.
- Do not claim underground pipes, foundations or utilities have been checked.
- Do not claim a plant is completely safe or guaranteed to survive.
- Separate visible observations from assumptions and missing information.
- Include on-site checks that materially affect the recommendation.
- If evidence is weak, lower confidence and explain why.

OUTPUT
Return ONLY one complete valid JSON object with these keys:
{
  "observations": ["Short user-facing observations"],
  "verifiedObservations": ["Facts directly supported by the photo or user input"],
  "assumptions": ["Tentative interpretations, explicitly labelled"],
  "missingInformation": ["Important unknowns"],
  "requiresOnSiteVerification": ["Practical checks before planting"],
  "confidence": {
    "overall": "low",
    "imageAnalysis": "low",
    "plantSuitability": "low",
    "placement": "low"
  },
  "plants": ["Exact supported plant names; these are provisional candidates, not guaranteed approvals"],
  "reasons": ["One specific reason per plant, same order as plants, including the main condition that needs checking"],
  "arrangement": ["Practical qualitative arrangement guidance; no invented distances"],
  "care": ["Plant-specific care guidance; avoid unsupported precision"],
  "sunlight": "Assessment that distinguishes visible lighting from daily exposure",
  "safety": ["Relevant infrastructure and site safety checks"],
  "placements": [
    {
      "plant": "Exact supported plant name",
      "zone": "Qualitative zone only",
      "position": "Provisional placement and what must be checked"
    }
  ],
  "region": "Resolved region if supported, otherwise user-provided location labelled unverified",
  "regionalGuidance": "Cautious location-aware guidance; identify unknown long-term climate factors"
}

Confidence values must be low, medium or high. Use high only when evidence genuinely supports it. Every plant must have a matching reason. Do not add unsupported plants. Do not output markdown or text outside JSON.`;

    const planResult = await generateJsonWithRetry(
      aiProvider,
      {
        content: planningPrompt,
        maxTokens: 3000,
        label: "garden planning",
      },
      "garden planning",
    );
    const planResponse = planResult.response;
    const ai = planResult.data;

    // Small local models sometimes return an empty list despite the prompt.
    // Ask for a separate, constrained candidate assessment rather than silently
    // substituting plants in application code.
    if (!Array.isArray(ai.plants) || ai.plants.length === 0) {
      const eligiblePlants = preferencePlants[normalizedPreference] ?? [];
      const candidatePrompt = `Assess these supported plant candidates for a provisional garden plan.
Location supplied by user: ${location}
Space type selected by user: ${space}
Preference: ${normalizedPreference}
Eligible candidates (do not add any others): ${eligiblePlants.join(", ")}
Available evidence: ${JSON.stringify(vision)}
Near-term weather only: ${JSON.stringify(climate)}

Return ONLY valid JSON:
{"plants":["exact candidate names"],"reasons":["one specific reason per plant, same order"]}

Consider each candidate individually using broad regional growing plausibility and the selected space type. Do not require the photo to prove soil or daily sunlight. Do not claim site suitability is confirmed. Exclude a candidate only if there is a known material conflict or no defensible broad rationale. State the key unknown condition in each reason. Do not return every candidate automatically. Do not invent dimensions, cultivar facts or local site measurements. If no candidate has a defensible rationale, return empty arrays.`;
      try {
        const candidateResult = await generateJsonWithRetry(
          aiProvider,
          {
            content: candidatePrompt,
            maxTokens: 1200,
            label: "provisional candidate assessment",
          },
          "provisional candidate assessment",
        );
        const candidateData = candidateResult.data;
        if (Array.isArray(candidateData?.plants) && candidateData.plants.length) {
          ai.plants = candidateData.plants;
          ai.reasons = Array.isArray(candidateData.reasons) ? candidateData.reasons : [];
        }
      } catch (candidateError) {
        console.warn("GreenRoots provisional candidate assessment unavailable:", candidateError);
      }
    }

    const result = normalizePlan(ai, location, normalizedPreference, climate);

    return NextResponse.json({
      success: true,
      mode: "live",
      provider: aiProvider.name,
      result: {
        ...result,
        climate,
        location,
        preference,
      },
      diagnostics: {
        visionFinishReason: visionResponse.finishReason ?? null,
        planningFinishReason: planResponse.finishReason ?? null,
        visionUsage: visionResponse.usage ?? null,
        planningUsage: planResponse.usage ?? null,
      },
    });
  } catch (error) {
    console.error("GreenRoots AI planner error:", error);

    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        { error: "AI analysis took too long. Please try again." },
        { status: 504 },
      );
    }

    const message =
      error instanceof Error ? error.message : "Unknown server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
