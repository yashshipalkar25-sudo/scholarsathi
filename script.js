let scholarships = [];
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function displayScholarships(list) {
    const results = document.getElementById("results");

    if (!list.length) {
        results.innerHTML = `
            <div class="empty-state">
                <span>🔎</span>
                <h3>No matching scholarships found</h3>
                <p>Try another search keyword or category.</p>
            </div>
        `;
        return;
    }

    results.innerHTML = `
        <div class="scholarship-grid">
            ${list.map(item => `
                <article class="scholarship-card">
                    <div class="card-top">
                        <span class="card-category">
                            ${escapeHTML(item.category)}
                        </span>
                        <span class="card-id">
                            #${escapeHTML(item.id)}
                        </span>
                    </div>

                    <h3>${escapeHTML(item.name)}</h3>

                    <p class="provider">
                        Provided by ${escapeHTML(item.provider)}
                    </p>

                    <p class="card-description">
                    ${escapeHTML(item.description)}
                    </p>

                    <p class="eligibility">
                    <strong>Eligibility:</strong>
                    ${escapeHTML(item.eligibility || "Check the official scholarship guidelines.")}
                    </p>
                    
                        ${escapeHTML(item.description)}
                    </p>

                    <div class="card-details">
                        <div>
                            <small>Education</small>
                            <strong>${escapeHTML(item.education)}</strong>
                        </div>
                        <div>
                            <small>Location</small>
                            <strong>${escapeHTML(item.state)}</strong>
                        </div>
                        <div>
                            <small>Deadline</small>
                            <strong>${escapeHTML(item.deadline)}</strong>
                        </div>
                    </div>

                    <div class="verification">
                        ${escapeHTML(item.status)}
                    </div>

                    <button class="apply-button" onclick="showScholarshipDetails(${Number(item.id)})">
    View Scholarship Details →
</button>
                    <a class="source-link"
                       href="${escapeHTML(item.source)}"
                       target="_blank"
                       rel="noopener noreferrer">
                        View source
                    </a>
                </article>
            `).join("")}
        </div>
    `;
}

function searchScholarships() {
    const query = document
        .getElementById("searchInput")
        .value.trim()
        .toLowerCase();

    const filtered = scholarships.filter(item => {
        const searchableText = [
            item.name,
            item.provider,
            item.category,
            item.education,
            item.type,
            item.state,
            item.description
        ].join(" ").toLowerCase();

        return searchableText.includes(query);
    });

    displayScholarships(filtered);
}

function selectCategory(category) {
    document.getElementById("searchInput").value = category;
    searchScholarships();

    document.getElementById("explore").scrollIntoView({
        behavior: "smooth"
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("searchInput")
        .addEventListener("keydown", event => {
            if (event.key === "Enter") {
                searchScholarships();
            }
        });

    try {
        const response = await fetch("scholarships.json");

        if (!response.ok) {
            throw new Error("Could not load scholarship data.");
        }

        scholarships = await response.json();
        displayScholarships(scholarships);

    } catch (error) {
        console.error(error);
        document.getElementById("results").innerHTML =
            "<p>Could not load scholarships. Please refresh the page.</p>";
    }
});

    displayScholarships(scholarships);
;


function findMatchingScholarships() {
    const state = document.getElementById("studentState").value;
    const category = document.getElementById("studentCategory").value;
    const education = document.getElementById("studentEducation").value;

    if (!state || !category || !education) {
        alert("Please select all your details.");
        return;
    }

    const matches = scholarships.filter(item => {
        const stateMatch =
            item.state === "All India" ||
            item.state === state;

        const categoryMatch =
            item.category === category ||
            item.category === "All";

        const educationMatch =
            item.education.toLowerCase().includes(education.toLowerCase()) ||
            item.education === "Post-Matric / Diploma";

        return stateMatch && categoryMatch && educationMatch;
    });

    displayScholarships(matches);

    document.getElementById("explore").scrollIntoView({
        behavior: "smooth"
    });
}
function showScholarshipDetails(id) {
    const scholarship = scholarships.find(
        item => Number(item.id) === id
    );

    if (!scholarship) {
        alert("Scholarship details not found.");
        return;
    }

    const details = document.getElementById("scholarshipDetails");

    details.innerHTML = `
        <h2>${escapeHTML(scholarship.name)}</h2>

        <p><strong>Provider:</strong>
        ${escapeHTML(scholarship.provider)}</p>

        <p><strong>Category:</strong>
        ${escapeHTML(scholarship.category || "Not available")}</p>

        <p><strong>Deadline:</strong>
        ${escapeHTML(scholarship.deadline || "Check official portal")}</p>

        <p><strong>Eligibility:</strong>
        ${escapeHTML(scholarship.eligibility || "Check the official scholarship guidelines.")}</p>

        <p><strong>Education:</strong>
        ${escapeHTML(scholarship.education || "Check official guidelines")}</p>

        <p><strong>Location:</strong>
        ${escapeHTML(scholarship.state || "Not available")}</p>

       <p><strong>Description:</strong>
${escapeHTML(scholarship.description || "More information is available in the official guidelines.")}</p>

${scholarship.specificationsLink ? `
    <p>
        <a href="${escapeHTML(scholarship.specificationsLink)}"
           target="_blank" rel="noopener noreferrer">
           📄 View Official Scholarship Guidelines
        </a>
    </p>
` : ""}

${scholarship.faqLink ? `
    <p>
        <a href="${escapeHTML(scholarship.faqLink)}"
           target="_blank" rel="noopener noreferrer">
           ❓ Read Frequently Asked Questions
        </a>
    </p>
` : ""}

        <a class="apply-button"
           href="${escapeHTML(scholarship.applyLink)}"
           target="_blank"
           rel="noopener noreferrer">
           Visit Official NSP Portal ↗
        </a>
    `;

    document.getElementById("scholarshipModal").style.display = "flex";
}

function closeScholarshipDetails() {
    document.getElementById("scholarshipModal").style.display = "none";
}