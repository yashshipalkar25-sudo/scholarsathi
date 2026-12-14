
const fs = require("fs");

async function collectNSP() {
    const url = "https://scholarships.gov.in/All-Scholarships";

    try {
        console.log("Collecting NSP scholarships...\n");

        const response = await fetch(url);
        const html = await response.text();
        const categoryUrl = new URL(
    "centralsOrsponsoredOrstate",
    response.url
);

for (const category of [
    "centralscheme",
    "sponserscheme",
    "statescheme"
]) {
    const categoryResponse = await fetch(categoryUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            central_sponsored_state: category
        })
    });

    const categoryHtml = await categoryResponse.text();
    const cards = categoryHtml.split(
    /<div class="row mb-4 border-1 border-bottom">/i
).slice(1);

const validCards = cards.filter(card =>
    /<h6[^>]*>[\s\S]*?<\/h6>/i.test(card)
);

console.log("Actual scholarship cards:", validCards.length);

    const schemeCount = (
        categoryHtml.match(/<h6[^>]*>[\s\S]*?<\/h6>/gi) || []
    ).length;

    console.log(
        category,
        "| Status:", categoryResponse.status,
        "| HTML:", categoryHtml.length,
        "| Headings:", schemeCount
    );
}
        console.log("HTML length:", html.length);

        console.log("Central Sector:", html.includes("Central Sector"));
console.log("Centrally Sponsored:", html.includes("Centrally Sponsored"));
console.log("State Scheme:", html.includes("State Scheme"));
const categoryLinks = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];

console.log("\nNSP CATEGORY LINKS:");
console.log("\nNSP DROPDOWN OPTIONS:");
const filterPos = html.indexOf('name="central_sponsored_state"');
const formStart = html.lastIndexOf("<form", filterPos);
const formEnd = html.indexOf("</form>", filterPos);

console.log("\n========== NSP FILTER FORM ==========");
console.log(
    html.substring(formStart, formEnd + 7).slice(0, 12000)
);

const selectBlocks = html.match(/<select\b[\s\S]*?<\/select>/gi) || [];

selectBlocks.forEach((select, i) => {
    console.log("\nDROPDOWN", i + 1);
    console.log(select.substring(0, 5000));
});

categoryLinks
    .filter(link => /central|state|sponsored|scheme/i.test(link[0]))
    .forEach(link => {
        console.log(link[2].replace(/<[^>]*>/g, "").trim(), "=>", link[1]);
    });

        {
    const inspectRegex = /<h6[^>]*>([\s\S]*?)<\/h6>/gi;
    let inspectMatch;
    let count = 0;

    while ((inspectMatch = inspectRegex.exec(html)) !== null && count < 3) {
        console.log("\n========== SCHOLARSHIP", count + 1, "==========");
        console.log(html.substring(inspectMatch.index - 1000, inspectMatch.index + 2500));
        count++;
    }
}

const records = [];

const categories = [
    { name: "Central Sector Schemes", value: "centralscheme" },
    { name: "Centrally Sponsored Schemes", value: "sponserscheme" },
    { name: "State Schemes", value: "statescheme" }
];

for (const category of categories) {
    console.log("\nCollecting:", category.name);

    const categoryUrl = new URL(
        "centralsOrsponsoredOrstate",
        response.url
    );

    const categoryResponse = await fetch(categoryUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            central_sponsored_state: category.value
        })
    });

    const categoryHtml = await categoryResponse.text();

    const scholarshipCards = categoryHtml.split(
        /<div class="row mb-4 border-1 border-bottom">/i
    ).slice(1);

    let extracted = 0;

    for (const card of scholarshipCards) {
        const nameMatch = card.match(
            /<h6[^>]*>([\s\S]*?)<\/h6>/i
        );

        if (!nameMatch) continue;

        const name = nameMatch[1]
            .replace(/<[^>]*>/g, "")
            .replace(/&amp;/g, "&")
            .replace(/&#39;/g, "'")
            .trim();

        const deadlineMatch = card.match(
            /Student Application\s*Open till\s*:\s*([0-9-]+)/i
        );

        const specificationsMatch = card.match(
            /<a[^>]*href=["']([^"']+)["'][^>]*>\s*Specifications\s*<\/a>/i
        );

        const faqMatch = card.match(
            /<a[^>]*href=["']([^"']+)["'][^>]*>\s*FAQ\s*<\/a>/i
        );

        records.push({
            id: records.length + 1,
            name: name,
            provider: "National Scholarship Portal",
            category: category.name,
            deadline: deadlineMatch
                ? deadlineMatch[1]
                : "Check official portal",
            applyLink: "https://scholarships.gov.in/All-Scholarships",
            specificationsLink: specificationsMatch
                ? new URL(specificationsMatch[1], response.url).href
                : "",
            faqLink: faqMatch
                ? new URL(faqMatch[1], response.url).href
                : "",
            source: "https://scholarships.gov.in/All-Scholarships"
        });

        extracted++;
    }

    console.log("Scholarships extracted:", extracted);
}

console.log("\nTotal scholarships collected:", records.length);


records.forEach((s, i) => console.log(i + 1, s.name));

       
        fs.writeFileSync(
            "nsp-collected.json",
            JSON.stringify(records, null, 2)
        );

        console.log("Scholarships found:", records.length);
        console.log("Saved to nsp-collected.json");

        mergeScholarships();
    } catch (error) {
        console.log("Collection failed:", error.message);
    }
}


function mergeScholarships() {
    const oldRecords = JSON.parse(
        fs.readFileSync("scholarships.json", "utf8")
    );

    const newRecords = JSON.parse(
        fs.readFileSync("nsp-collected.json", "utf8")
    );

    const scholarshipMap = new Map();

    // Keep existing scholarships
    oldRecords.forEach(s => {
        scholarshipMap.set(
            s.name.toLowerCase().trim(),
            s
        );
    });

    // Add new scholarships and update existing ones
    newRecords.forEach(s => {
        const key = s.name.toLowerCase().trim();
        const existing = scholarshipMap.get(key);

        if (existing) {
            scholarshipMap.set(key, {
                ...existing,
                ...Object.fromEntries(
                    Object.entries(s).filter(
                        ([, value]) => value !== "" && value !== null && value !== undefined
                    )
                )
            });
        } else {
            scholarshipMap.set(key, s);
        }
    });

    const combined = Array.from(scholarshipMap.values());

    fs.writeFileSync(
        "scholarships.json",
        JSON.stringify(combined, null, 2)
    );

    console.log("\nAutomatic update complete!");
    console.log("Previous records:", oldRecords.length);
    console.log("Collected records:", newRecords.length);
    console.log("Updated database:", combined.length);
}
console.log("NSP page inspection starting...");
collectNSP();
