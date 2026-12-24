"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Leaf,
  Upload,
  Image as ImageIcon,
  MapPin,
  Trees,
  Sparkles,
  ArrowLeft,
  Loader2,
  Sprout,
  X,
  Download,
} from "lucide-react";
const plantCatalog: Record<
  string,
  {
    image: string;
    source: string;
    sunlight: string;
    watering: string;
    growth: string;
    description: string;
    type: "tree" | "flower" | "ornamental";
  }
> = {
  // FRUIT TREES
  Mango: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Mango_on_tree.JPG?width=700",
    source: "https://commons.wikimedia.org/wiki/File:Mango_on_tree.JPG",
    sunlight: "6–8 hours of direct sunlight",
    watering: "Deep watering; adjust to soil moisture",
    growth: "Approximately 3–5 years to fruit when grafted",
    description: "A long-lived tropical fruit tree suited to warm climates.",
    type: "tree",
  },

  Guava: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Psidium_guajava_at_Kadavoor.jpg?width=700",
    source:
      "https://commons.wikimedia.org/wiki/File:Psidium_guajava_at_Kadavoor.jpg",
    sunlight: "Full sunlight",
    watering: "Moderate; increase during dry periods",
    growth: "Approximately 2–3 years to fruit when grafted",
    description: "A productive fruit tree with relatively compact growth.",
    type: "tree",
  },

  Lemon: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Citrus_limon.jpg?width=700",
    source: "https://commons.wikimedia.org/wiki/File:Citrus_limon.jpg",
    sunlight: "6–8 hours of sunlight",
    watering: "Regular watering without waterlogging",
    growth: "Approximately 2–3 years to fruit when grafted",
    description: "A useful citrus plant for gardens and suitable containers.",
    type: "tree",
  },

  // SHADE TREES
  Neem: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/A_neem_tree.jpg?width=700",
    source: "https://commons.wikimedia.org/wiki/File:A_neem_tree.jpg",
    sunlight: "Full sunlight",
    watering: "Moderate while establishing; drought tolerant later",
    growth: "A medium-to-large tree at maturity",
    description: "A hardy evergreen tree well adapted to warm Indian climates.",
    type: "tree",
  },

  Arjun: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Arjun.jpg?width=700",
    source: "https://commons.wikimedia.org/wiki/File:Arjun.jpg",
    sunlight: "Full sunlight",
    watering: "Regular while young; avoid waterlogging",
    growth: "A large shade tree at maturity",
    description:
      "A native Indian tree commonly planted along roads and water bodies.",
    type: "tree",
  },

  Amaltas: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Amaltaas.jpg?width=700",
    source: "https://commons.wikimedia.org/wiki/File:Amaltaas.jpg",
    sunlight: "Full sunlight",
    watering: "Moderate while establishing",
    growth: "A medium-sized ornamental tree",
    description:
      "A beautiful Indian tree known for its hanging golden-yellow flowers.",
    type: "tree",
  },

  // DECORATIVE PLANTS
  "Areca Palm": {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Areca_palm_1.jpg?width=700",
    source: "https://commons.wikimedia.org/wiki/File:Areca_palm_1.jpg",
    sunlight: "Bright indirect light or filtered sunlight",
    watering: "Keep soil lightly moist, not soggy",
    growth: "Clumping palm; grows gradually over several years",
    description:
      "An elegant tropical palm suitable for decorative garden spaces.",
    type: "ornamental",
  },

  Croton: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Croton_plant.jpg?width=700",
    source: "https://commons.wikimedia.org/wiki/File:Croton_plant.jpg",
    sunlight: "Bright light; some gentle direct sunlight",
    watering: "Water when the top layer of soil begins to dry",
    growth: "A colourful foliage shrub",
    description:
      "A decorative plant known for its vibrant, multicoloured leaves.",
    type: "ornamental",
  },

  "Snake Plant": {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Snake_plant_%28Sansevieria_trifasciata%29.jpg?width=700",
    source:
      "https://commons.wikimedia.org/wiki/File:Snake_plant_(Sansevieria_trifasciata).jpg",
    sunlight: "Low to bright indirect light",
    watering: "Allow soil to dry between waterings",
    growth: "Slow-growing ornamental foliage plant",
    description: "A low-maintenance plant with distinctive upright leaves.",
    type: "ornamental",
  },

  // FLOWERING PLANTS
  Hibiscus: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Hibiscus_Rosa-sinensis.jpg?width=700",
    source:
      "https://commons.wikimedia.org/wiki/File:Hibiscus_Rosa-sinensis.jpg",
    sunlight: "At least 5–6 hours of sunlight",
    watering: "Regular watering during warm weather",
    growth: "Can flower repeatedly in suitable conditions",
    description: "A popular tropical flowering shrub with colourful blooms.",
    type: "flower",
  },

  Bougainvillea: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Bougainvillea_%281%29.jpg?width=700",
    source: "https://commons.wikimedia.org/wiki/File:Bougainvillea_(1).jpg",
    sunlight: "At least 6 hours of direct sunlight",
    watering: "Moderate; allow soil to dry slightly",
    growth: "A vigorous flowering climber or shrub",
    description:
      "A vibrant flowering plant suitable for walls, fences and trellises.",
    type: "flower",
  },

  Marigold: {
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Tagetes_erecta-marigold-.jpg?width=700",
    source:
      "https://commons.wikimedia.org/wiki/File:Tagetes_erecta-marigold-.jpg",
    sunlight: "6 hours or more of sunlight",
    watering: "Moderate; avoid waterlogging",
    growth: "Usually flowers within 8–12 weeks",
    description:
      "A cheerful seasonal flowering plant popular in Indian gardens.",
    type: "flower",
  },
};

const preferencePlantGroups: Record<string, string[]> = {
  "Fruit Trees": ["Mango", "Guava", "Lemon"],
  "Shade Trees": ["Neem", "Arjun", "Amaltas"],
  "Decorative Plants": ["Areca Palm", "Croton", "Snake Plant"],
  "Flowering Plants": ["Hibiscus", "Bougainvillea", "Marigold"],
  "Mixed Garden": Object.keys(plantCatalog),
};

function normalizePlantLabel(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().replace(/\s+/g, " ").toLowerCase();
  return Object.keys(plantCatalog).find(
    (plant) => plant.toLowerCase() === normalized,
  ) ?? null;
}

function getVisiblePlants(plan: { plants: string[]; preference: string }): string[] {
  const preferenceKey = Object.keys(preferencePlantGroups).find(
    (key) => key.toLowerCase() === plan.preference.trim().toLowerCase(),
  );
  if (!preferenceKey) return [];
  const allowed = new Set(preferencePlantGroups[preferenceKey]);
  const result: string[] = [];

  for (const rawPlant of plan.plants) {
    const plant = normalizePlantLabel(rawPlant);
    if (plant && allowed.has(plant) && !result.includes(plant)) {
      result.push(plant);
    }
  }
  return result;
}

function getPlantReason(
  plan: { plants: string[]; reasons: string[] },
  plant: string,
): string {
  const index = plan.plants.findIndex(
    (candidate) => normalizePlantLabel(candidate) === plant,
  );
  const reason = index >= 0 ? plan.reasons[index]?.trim() : "";
  const namedPlants = Object.keys(plantCatalog).filter((name) =>
    reason.toLowerCase().includes(name.toLowerCase()),
  );

  if (!reason || namedPlants.length > 1 || reason.length < 35) {
    return "The AI did not provide a distinct site-specific reason for this plant. Check local climate, soil, drainage, sunlight and mature size before deciding.";
  }
  return reason;
}

export default function AIPlannerPage() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [location, setLocation] = useState("");
  const [space, setSpace] = useState("");
  const [preference, setPreference] = useState("");
  const [loading, setLoading] = useState(false);
  type GardenPlan = {
    mode: "demo" | "live";
    location: string;
    space: string;
    preference: string;
    plants: string[];
    arrangement: string[];
    care: string[];
    photo: string;
    region: string;
    regionalGuidance: string;
    observations: string[];
    verifiedObservations: string[];
    assumptions: string[];
    missingInformation: string[];
    requiresOnSiteVerification: string[];
    confidence: {
      overall: "low" | "medium" | "high";
      imageAnalysis: "low" | "medium" | "high";
      plantSuitability: "low" | "medium" | "high";
      placement: "low" | "medium" | "high";
    };
    reasons: string[];
    sunlight: string;
    safety: string[];
    placements: {
      plant: string;
      zone: string;
      position: string;
    }[];
  };

  const [result, setResult] = useState<GardenPlan | null>(null);
  const [error, setError] = useState("");
  const isTerrace = result?.space.includes("balcony or terrace");
  const isSmallGarden = result?.space.includes("Small garden");
  const isMediumGarden = result?.space.includes("Medium garden");
  const isLargeGarden = result?.space.includes("Large garden");
  const isFarm = result?.space.includes("Farm or open land");
  const visiblePlants = result ? getVisiblePlants(result) : [];

  const blueprintTitle = isTerrace
    ? "Terrace & Balcony Layout"
    : isSmallGarden
      ? "Compact Garden Layout"
      : isMediumGarden
        ? "Balanced Garden Layout"
        : isLargeGarden
          ? "Spacious Garden Layout"
          : "Farm & Open Land Layout";

  const blueprintDescription = isTerrace
    ? "A container-based arrangement designed for balconies and terraces."
    : isSmallGarden
      ? "A compact arrangement that preserves useful open space."
      : isMediumGarden
        ? "A balanced arrangement combining planting zones and open space."
        : isLargeGarden
          ? "A spacious arrangement with separate planting zones."
          : "A wide-spaced conceptual arrangement for larger open areas.";

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleImage(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    setError("");
    setResult(null);
    setPreview(URL.createObjectURL(file));
    setImage(file);
  }
  function downloadGardenPlan() {
    if (!result) return;

    const escapeHtml = (value: string) =>
      value.replace(/[&<>"']/g, (char) => {
        const entities: Record<string, string> = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        };
        return entities[char];
      });

    const plantCards = result.plants
      .map((plant) => {
        const details = plantCatalog[plant];

        return `
        <div class="plant">
          <h3>${escapeHtml(plant)}</h3>
          <p>${escapeHtml(details?.description ?? "Recommended garden plant")}</p>
          <p><b>Sunlight:</b> ${escapeHtml(details?.sunlight ?? "Check locally")}</p>
          <p><b>Watering:</b> ${escapeHtml(details?.watering ?? "As required")}</p>
          <p><b>Why recommended:</b> ${escapeHtml(result.reasons[result.plants.indexOf(plant)] ?? "Site suitability requires verification.")}</p>
          <p><b>Growth:</b> ${escapeHtml(details?.growth ?? "Varies by conditions")}</p>
        </div>
      `;
      })
      .join("");

    const html = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>GreenRoots Garden Plan</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        max-width: 850px;
        margin: 40px auto;
        padding: 25px;
        color: #24352a;
        background: #f7fbf7;
        line-height: 1.7;
      }
      header {
        background: #087c45;
        color: white;
        padding: 30px;
        border-radius: 14px;
      }
      h1 { margin-bottom: 5px; }
      h2 { color: #087c45; margin-top: 30px; }
      .box, .plant {
        background: white;
        border: 1px solid #dcecdf;
        border-radius: 12px;
        padding: 18px;
        margin-top: 14px;
      }
      .plants {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
      }
      .plant h3 { color: #087c45; }
      .notice {
        background: #fff8df;
        border: 1px solid #f0d98b;
        padding: 15px;
        border-radius: 10px;
        margin-top: 25px;
      }
      @media print {
        body { background: white; margin: 0; }
        .plant { break-inside: avoid; }
      }
    </style>
  </head>
  <body>
    <header>
      <h1>🌱 GreenRoots</h1>
      <h2 style="color:white">Your Garden Plan</h2>
      <p>A greener space begins with a thoughtful plan.</p>
    </header>

    <h2>Garden Overview</h2>
    <div class="box">
      <p><b>Location:</b> ${escapeHtml(result.location)}</p>
      <p><b>Available Space:</b> ${escapeHtml(result.space)}</p>
      <p><b>Preference:</b> ${escapeHtml(result.preference)}</p>
      <p><b>Region:</b> ${escapeHtml(result.region)}</p>
    </div>

    <h2>Regional Planting Guidance</h2>
    <div class="box">
      ${escapeHtml(result.regionalGuidance)}
    </div>

    <h2>AI Confidence and Limitations</h2>
    <div class="box">
      <p><b>Overall:</b> ${escapeHtml(result.confidence.overall)}</p>
      <p><b>Image analysis:</b> ${escapeHtml(result.confidence.imageAnalysis)}</p>
      <p><b>Plant suitability:</b> ${escapeHtml(result.confidence.plantSuitability)}</p>
      <p><b>Placement:</b> ${escapeHtml(result.confidence.placement)}</p>
      ${result.assumptions.map((item) => `<p><b>Assumption:</b> ${escapeHtml(item)}</p>`).join("")}
      ${result.missingInformation.map((item) => `<p><b>Still needed:</b> ${escapeHtml(item)}</p>`).join("")}
      ${result.requiresOnSiteVerification.map((item) => `<p><b>Verify on site:</b> ${escapeHtml(item)}</p>`).join("")}
    </div>

    <h2>Recommended Plants</h2>
    <div class="plants">${plantCards}</div>

    <h2>Suggested Garden Arrangement</h2>
    <div class="box">
      ${result.arrangement
        .map((step, i) => `<p>${i + 1}. ${escapeHtml(step)}</p>`)
        .join("")}
    </div>

    <h2>Plant Care Guide</h2>
    <div class="box">
      ${result.care.map((tip) => `<p>✓ ${escapeHtml(tip)}</p>`).join("")}
    </div>

   <div class="notice">
  <b>
    ${
      result.mode === "demo"
        ? "AI Planning Disclaimer:"
        : "Garden Planning Disclaimer:"
    }
  </b>

  ${
    result.mode === "demo"
      ? "This report contains AI-generated suggestions based on your uploaded photograph."
      : "Recommendations are AI-generated suggestions and should be verified against actual soil, climate and site conditions."
  }

  Always check mature plant size, root spread and building safety before planting.
</div>

    <p style="text-align:center;margin-top:35px;color:#64816c">
      Growing a greener tomorrow, one tree at a time. 🌱
    </p>
  </body>
  </html>
  `;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "GreenRoots-Garden-Plan.html";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function generatePlan() {
    if (!image || !location.trim() || !space || !preference) {
      setError("Please upload a photo and complete all garden details.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();

      formData.append("image", image);
      formData.append("location", location.trim());
      formData.append("space", space);
      formData.append("preference", preference);

      const response = await fetch("/api/ai-planner", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to generate your garden plan.");
      }

      const aiResult = data.result;
      const allowedPlants = getVisiblePlants({
        plants: Array.isArray(aiResult.plants) ? aiResult.plants : [],
        preference,
      });
      const alignedReasons = allowedPlants.map((plant) => {
        const sourceIndex = (aiResult.plants ?? []).findIndex(
          (candidate: unknown) => normalizePlantLabel(candidate) === plant,
        );
        return typeof aiResult.reasons?.[sourceIndex] === "string"
          ? aiResult.reasons[sourceIndex]
          : "";
      });

      const gardenPlan: GardenPlan = {
        mode: data.mode,
        photo: preview,
        location: location.trim(),
        space,
        preference,

        region: aiResult.region,
        regionalGuidance: aiResult.regionalGuidance,

        observations: aiResult.observations,
        verifiedObservations: aiResult.verifiedObservations ?? aiResult.observations,
        assumptions: aiResult.assumptions ?? [],
        missingInformation: aiResult.missingInformation ?? [],
        requiresOnSiteVerification: aiResult.requiresOnSiteVerification ?? [],
        confidence: aiResult.confidence ?? {
          overall: "low",
          imageAnalysis: "low",
          plantSuitability: "low",
          placement: "low",
        },
        plants: allowedPlants,
        reasons: alignedReasons,
        arrangement: aiResult.arrangement,
        care: aiResult.care,
        sunlight: aiResult.sunlight,
        safety: aiResult.safety,
        placements: Array.isArray(aiResult.placements)
          ? aiResult.placements
              .filter((item: unknown): item is { plant: unknown; zone: string; position: string } =>
                typeof item === "object" && item !== null &&
                "plant" in item && "zone" in item && "position" in item &&
                typeof item.zone === "string" && typeof item.position === "string" &&
                allowedPlants.includes(normalizePlantLabel(item.plant) ?? "")
              )
              .map((item: { plant: unknown; zone: string; position: string }) => ({
                plant: normalizePlantLabel(item.plant)!,
                zone: item.zone.trim(),
                position: item.position.trim(),
              }))
          : [],
      };

      setResult(gardenPlan);
    } catch (error) {
      console.error("Garden plan generation failed:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-green-700">
            <ArrowLeft size={19} />
            <span className="font-medium">Back to GreenRoots</span>
          </Link>

          <div className="flex items-center gap-2 text-xl font-bold text-green-800">
            <Leaf />
            GreenRoots
          </div>
        </div>

        {/* Introduction */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2 text-sm font-semibold text-green-700 shadow-sm">
            <Sparkles size={16} />
            Garden Planner
          </div>

          <h1 className="text-3xl font-extrabold leading-tight text-gray-900 sm:text-5xl">
            Design Your
            <span className="block text-green-600">Perfect Green Space</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Share details about your outdoor space and discover suitable plants,
            planting arrangements and maintenance ideas.
          </p>

          <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            AI-powered garden planning
          </div>
        </div>

        {/* Form */}
        <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-xl sm:p-9">
          {/* Photo Upload */}
          <div className="mb-7">
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
              01. Upload Your Garden Photo
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Choose a clear photograph of your garden or outdoor space.
            </p>
          </div>

          <label className="group flex min-h-64 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-green-300 bg-green-50/50 text-center transition hover:border-green-500 hover:bg-green-50">
            {preview ? (
              <div className="relative w-full">
                <img
                  src={preview}
                  alt="Garden preview"
                  className="max-h-80 w-full object-contain"
                />

                <span className="absolute right-3 top-3 rounded-full bg-white p-2 text-gray-700 shadow">
                  <ImageIcon size={18} />
                </span>
              </div>
            ) : (
              <>
                <div className="mb-4 rounded-full bg-green-100 p-5 text-green-700 transition group-hover:scale-110">
                  <Upload size={30} />
                </div>

                <p className="font-semibold text-gray-800">
                  Click to upload or choose a photo
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  JPG, PNG or WEBP · Maximum 5 MB
                </p>
              </>
            )}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => handleImage(event.target.files?.[0])}
            />
          </label>

          {image && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-green-50 px-4 py-3">
              <p className="truncate text-sm font-medium text-green-800">
                {image.name}
              </p>

              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setResult(null);
                  setError("");
                }}
                className="ml-3 rounded-full p-2 text-gray-500 hover:bg-white"
                aria-label="Remove uploaded image"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Garden Details */}
          <div className="mt-10">
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
              02. Tell Us About Your Space
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Provide some details about your garden.
            </p>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {/* Location */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <MapPin size={17} className="text-green-600" />
                Your Location
              </label>

              <input
                type="text"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. Gorakhpur, Uttar Pradesh"
                maxLength={120}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Space */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Trees size={17} className="text-green-600" />
                Available Space
              </label>

              <select
                value={space}
                onChange={(event) => setSpace(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
              >
                <option value="">Select your space</option>
                <option value="Small balcony or terrace">
                  Small balcony or terrace
                </option>
                <option value="Small garden under 500 sq ft">
                  Small garden (under 500 sq ft)
                </option>
                <option value="Medium garden 500-1500 sq ft">
                  Medium garden (500–1500 sq ft)
                </option>
                <option value="Large garden over 1500 sq ft">
                  Large garden (over 1500 sq ft)
                </option>
                <option value="Farm or open land">Farm or open land</option>
              </select>
            </div>
          </div>

          {/* Plant Preference */}
          <div className="mt-6">
            <label className="mb-3 block text-sm font-semibold text-gray-700">
              What would you like to grow?
            </label>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                "Fruit Trees",
                "Shade Trees",
                "Decorative Plants",
                "Flowering Plants",
                "Mixed Garden",
              ].map((option) => (
                <button
                  type="button"
                  key={option}
                  onClick={() => {
                    setPreference(option);
                    setError("");
                    setResult(null);
                  }}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    preference === option
                      ? "border-green-600 bg-green-50 text-green-700"
                      : "border-gray-200 text-gray-600 hover:border-green-400"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Generate Button */}
          <button
            type="button"
            onClick={generatePlan}
            disabled={loading}
            className="mt-9 flex w-full items-center justify-center gap-3 rounded-full bg-green-600 px-6 py-4 font-bold text-white shadow-lg shadow-green-600/20 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={21} />
                Preparing Your Garden Plan...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Generate AI Garden Plan
              </>
            )}
          </button>

          <p className="mt-4 text-center text-xs leading-5 text-gray-400">
            Your photograph will be analysed by the configured AI provider. Recommendations should still be checked against actual site conditions.
          </p>
        </div>

        {/* Results */}
        {result && (
          <div
            className={`mb-6 rounded-xl border p-4 ${
              result.mode === "live"
                ? "border-green-200 bg-green-50"
                : "border-amber-200 bg-amber-50"
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              <p className="font-semibold">
                {result.mode === "live"
                  ? "AI Garden Analysis"
                  : "AI Analysis"}
              </p>
            </div>

            <p className="mt-1 text-sm text-gray-600">
              {result.mode === "live"
                ? "Your photograph was submitted for AI-powered garden analysis."
                : "Sample recommendations are being displayed. Your photograph has not been analysed by AI."}
            </p>
          </div>
        )}

        {result && (
          <section
            id="garden-plan"
            className="mt-10 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xl"
          >
            {/* Results Header */}
            <div className="bg-gradient-to-br from-green-700 via-green-600 to-emerald-600 p-7 text-white sm:p-10">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-white/15 p-3">
                  <Sparkles size={26} />
                </div>

                <div>
                  <p className="text-sm font-medium text-green-100">
                    GREENROOTS GARDEN PLANNER
                  </p>
                  <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                    Your Garden Plan
                  </h2>
                </div>
              </div>

              <p className="mt-5 max-w-xl text-sm leading-7 text-green-50 sm:text-base">
                Your garden assessment is ready. Review the observations,
                recommendations and site checks before planting.
              </p>

              <div className="mt-5 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                AI-powered garden assessment
              </div>
            </div>

            <div className="space-y-9 p-6 sm:p-10">
              {/* Uploaded Garden Photograph */}
              <div>
                <p className="mb-2 text-sm font-semibold text-green-700">
                  YOUR UPLOADED SPACE
                </p>

                <h3 className="mb-4 text-xl font-bold text-gray-900">
                  Garden Photograph
                </h3>

                <div className="overflow-hidden rounded-2xl border border-green-100 bg-green-50 p-3">
                  <img
                    src={result.photo}
                    alt="Uploaded garden space"
                    className="max-h-[420px] w-full rounded-xl object-cover"
                  />

                  <p className="mt-3 text-xs text-gray-500">
                    Photograph used for the AI-assisted site assessment. Visual observations are not a substitute for an on-site survey.
                  </p>
                </div>
              </div>

              {/* AI Photo Observations */}
              <div className="rounded-2xl border border-sky-100 bg-sky-50 p-6">
                <div className="mb-3 flex items-center gap-3">
                  <div className="rounded-xl bg-white p-3 text-sky-700">
                    <ImageIcon size={22} />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-sky-700">
                      COMPUTER VISION
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-gray-900">
                      AI Photo Observations
                    </h3>
                  </div>
                </div>
                {result.observations.length > 0 ? (
                  <ul className="space-y-2">
                    {result.observations.map((observation, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm leading-6 text-gray-700">
                        <span className="mt-1 text-sky-700">•</span>
                        <span>{observation}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm leading-6 text-gray-600">
                    The model did not return detailed visual observations for this image.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50 p-6">
                <h3 className="text-lg font-bold text-amber-950">Confidence &amp; limitations</h3>
                <p className="mt-2 text-sm text-amber-900">
                  Overall confidence: <strong className="capitalize">{result.confidence.overall}</strong>.
                  Image: <strong className="capitalize">{result.confidence.imageAnalysis}</strong>,
                  plant suitability: <strong className="capitalize">{result.confidence.plantSuitability}</strong>,
                  placement: <strong className="capitalize">{result.confidence.placement}</strong>.
                </p>
                {result.assumptions.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-amber-950">Assumptions</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
                      {result.assumptions.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  </div>
                )}
                {result.missingInformation.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-amber-950">Information still needed</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
                      {result.missingInformation.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  </div>
                )}
                {result.requiresOnSiteVerification.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-amber-950">Check on site before planting</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
                      {result.requiresOnSiteVerification.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  </div>
                )}
              </div>

              {/* Garden Overview */}
              <div>
                <h3 className="mb-4 text-lg font-bold text-gray-900">
                  Garden Overview
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
                    <MapPin className="mb-3 text-green-700" size={23} />
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Location
                    </p>
                    <p className="mt-1 font-bold text-gray-900">
                      {result.location}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
                    <Trees className="mb-3 text-green-700" size={23} />
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Available Space
                    </p>
                    <p className="mt-1 font-bold text-gray-900">
                      {result.space}
                    </p>
                  </div>
                </div>
              </div>
              {/* Regional Guidance */}
              <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white p-3 text-green-700">
                    <MapPin size={23} />
                  </div>

                  <div>
                    <p className="text-xs font-bold tracking-wider text-green-700">
                      REGIONAL PLANTING GUIDE
                    </p>

                    <h3 className="mt-1 text-lg font-bold text-gray-900">
                      {result.region}
                    </h3>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-7 text-gray-700">
                  {result.regionalGuidance}
                </p>
              </div>
              {/* Recommended Plants */}
              <div>
                <div className="mb-4">
                  <p className="text-sm font-semibold text-green-700">
                    PLANT RECOMMENDATIONS
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-gray-900">
                    Plants for Your Garden
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Based on your selected preference: {result.preference}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-gray-500">
                    Plant suggestions are provisional candidates. Confirm soil, drainage, sunlight, water availability and mature spacing on site before planting.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {result.plants.length === 0 ? (
                    <div className="col-span-full w-full min-w-0 rounded-2xl border border-amber-200 bg-amber-50 p-6">
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">🌱</span>

                        <div>
                          <h4 className="font-bold text-gray-900">
                            No confirmed plant recommendations yet
                          </h4>

                          <p className="mt-2 text-sm leading-6 text-gray-600">
                            The planner could not establish a sufficiently
                            supported recommendation for your selected
                            preference and site details. This does not mean
                            your space is unsuitable for planting.
                          </p>

                          <p className="mt-3 text-sm leading-6 text-gray-700">
                            Add measurements, sunlight observations, soil and
                            drainage details, or a clearer site photograph,
                            then generate another assessment. No alternative
                            plants have been substituted.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    visiblePlants.map((plant) => {
                      const details = plantCatalog[plant];

                      if (!details) return null;

                      return (
                        <article
                          key={plant}
                          className="group overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                        >
                          <div className="relative h-52 overflow-hidden bg-green-50">
                            <img
                              src={details.image}
                              alt={plant}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />

                            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-green-800 shadow-sm">
                              {details.type === "tree"
                                ? "Tree"
                                : details.type === "flower"
                                  ? "Flowering Plant"
                                  : "Ornamental"}
                            </span>
                          </div>

                          <div className="p-5">
                            <h4 className="text-lg font-bold text-gray-900">
                              {plant}
                            </h4>

                            <p className="mt-2 text-sm leading-6 text-gray-600">
                              {details.description}
                            </p>

                            <div className="mt-4 rounded-xl bg-green-50 p-3">
                              <p className="text-xs font-bold uppercase tracking-wide text-green-700">
                                Why we recommend it
                              </p>

                              <p className="mt-1 text-sm leading-6 text-gray-700">
                                {getPlantReason(result, plant)}
                              </p>
                            </div>

                            <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
                              <div>
                                <p className="text-xs font-semibold text-gray-500">
                                  SUNLIGHT
                                </p>
                                <p className="mt-1 text-sm text-gray-800">
                                  {details.sunlight}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs font-semibold text-gray-500">
                                  WATERING
                                </p>
                                <p className="mt-1 text-sm text-gray-800">
                                  {details.watering}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs font-semibold text-gray-500">
                                  GROWTH
                                </p>
                                <p className="mt-1 text-sm text-gray-800">
                                  {details.growth}
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Dynamic Visual Garden Layout */}
              <div>
                <p className="text-sm font-semibold text-green-700">
                  YOUR GARDEN BLUEPRINT
                </p>

                <h3 className="mt-1 text-xl font-bold text-gray-900">
                  {blueprintTitle}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  {blueprintDescription}
                </p>

                <div className="mt-5 overflow-hidden rounded-3xl border border-green-200 bg-[#edf7e9] p-4 sm:p-7">
                  <div className="rounded-2xl border-2 border-dashed border-green-400 bg-green-50 p-4 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                      <span className="text-xs font-bold tracking-wider text-green-800">
                        {isTerrace ? "TERRACE / BALCONY" : "GARDEN BOUNDARY"}
                      </span>

                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-700">
                        Concept layout
                      </span>
                    </div>

                    {/* AI Plant Placement Layout */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {visiblePlants.map((plant) => {
                        const details = plantCatalog[plant];

                        if (!details) return null;

                        const placement = (result.placements ?? []).find(
                          (item) => item.plant === plant,
                        );

                        const icon =
                          details.type === "flower"
                            ? "🌺"
                            : details.type === "ornamental"
                              ? "🪴"
                              : "🌳";

                        return (
                          <div
                            key={plant}
                            className="rounded-2xl border border-green-200 bg-white p-4 shadow-sm"
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 text-2xl">
                                {icon}
                              </div>

                              <div>
                                <h4 className="font-bold text-gray-900">
                                  {plant}
                                </h4>

                                <p className="text-xs text-green-700">
                                  {placement?.position ||
                                    "Position to be confirmed"}
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 rounded-xl bg-green-50 p-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                                Suggested growing zone
                              </p>

                              <p className="mt-1 text-sm text-gray-700">
                                {placement?.zone ||
                                  "Select a suitable growing zone after inspecting the site."}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Open Space */}
                    <div className="mt-5 rounded-xl border border-green-200 bg-white/80 p-4 text-center">
                      <p className="text-xs font-semibold text-green-800">
                        {isTerrace
                          ? "OPEN TERRACE SPACE"
                          : isFarm
                            ? "WIDE OPEN GROWING SPACE"
                            : "OPEN GROWING SPACE"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {isTerrace
                          ? "Keep walking paths clear and distribute container weight safely."
                          : isFarm
                            ? "Allow adequate spacing for mature tree canopies and future growth."
                            : "Maintain sufficient spacing for healthy plant development."}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-center text-xs leading-5 text-gray-500">
                    Illustrative concept only. Actual positions depend on
                    measurements, mature plant size, sunlight, soil and
                    drainage.
                  </p>
                </div>
              </div>

              {/* Garden Arrangement */}
              <div>
                <p className="text-sm font-semibold text-green-700">
                  PLANNING GUIDE
                </p>

                <h3 className="mb-5 mt-1 text-xl font-bold text-gray-900">
                  Suggested Garden Arrangement
                </h3>

                <div className="space-y-4">
                  {(result.arrangement.length ? result.arrangement : ["Confirm the usable planting area and mark existing trees, buildings, paths and utilities before deciding where plants can go.", "Group selected plants by their sunlight and watering needs.", "Confirm mature size and actual spacing using reliable plant guidance and on-site measurements."]).map((step, index) => (
                    <div key={index} className="flex items-start gap-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-700">
                        {index + 1}
                      </div>

                      <p className="pt-1.5 text-sm leading-7 text-gray-700">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Care Tips */}
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:p-7">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-xl bg-white p-3 text-green-700">
                    <Sprout size={23} />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      Your Garden Care Guide
                    </h3>
                    <p className="text-sm text-gray-500">
                      Essential plant-care reminders
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {(result.care.length ? result.care : ["Check soil texture, drainage and water availability at each intended planting location.", "Use species-specific care guidance for each selected plant rather than one schedule for all plants.", "Monitor newly planted specimens and adjust care to observed soil moisture and local weather."]).map((tip, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <span className="mt-1 text-green-700">✓</span>
                      <p className="text-sm leading-6 text-gray-700">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Garden Safety */}
              <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5 sm:p-7">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-xl bg-white p-3 text-orange-700">
                    <Leaf size={23} />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900">
                      Garden Safety & Important Considerations
                    </h3>

                    <p className="text-sm text-gray-500">
                      Important checks before planting
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {(result.safety.length ? result.safety : ["Check for overhead wires, underground utilities, foundations, drains and pathways before digging.", "Confirm mature plant size and root behaviour with a reliable local horticultural source."]).map((item, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <span className="mt-1 text-orange-700">⚠</span>

                      <p className="text-sm leading-6 text-gray-700">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mode-specific Disclaimer */}
              <div
                className={`rounded-xl border p-4 ${
                  result.mode === "demo"
                    ? "border-amber-200 bg-amber-50"
                    : "border-green-200 bg-green-50"
                }`}
              >
                <p className="text-sm leading-6 text-gray-700">
                  <strong>
                    {result.mode === "demo"
                      ? "AI Planning:"
                      : "AI Planning Disclaimer:"}
                  </strong>{" "}
                  {result.mode === "demo"
                    ? "This plan contains AI-generated suggestions. Your uploaded photograph was analysed locally."
                    : "Recommendations are AI-generated suggestions. Actual planting decisions should be verified against site conditions."}{" "}
                  Always verify soil, drainage, mature plant size and local
                  growing conditions.
                </p>
              </div>

              {/* Garden Plan Actions */}
              <div className="flex flex-col justify-center gap-4 sm:flex-row print:hidden">
                <button
                  type="button"
                  onClick={downloadGardenPlan}
                  className="flex items-center justify-center gap-2 rounded-full border border-green-600 px-7 py-4 font-bold text-green-700 transition hover:bg-green-50"
                >
                  <Download size={19} />
                  Download Garden Plan
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center justify-center gap-2 rounded-full bg-green-600 px-7 py-4 font-bold text-white transition hover:bg-green-700"
                >
                  <Sparkles size={19} />
                  Print / Save as PDF
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        <p className="mt-10 text-center text-sm text-gray-400">
          Growing a greener tomorrow, one tree at a time. 🌱
        </p>
      </div>
    </main>
  );
}
