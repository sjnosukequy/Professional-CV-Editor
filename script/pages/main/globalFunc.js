import CoverLetter_Type from "../../constants/coverLetter.js";

let CoverLetter_Obj = { ...CoverLetter_Type };

export async function downloadJson(obj) {
    //   const obj = getObject();
    const blob = new Blob([JSON.stringify(obj)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const saveName = prompt("Enter a name for your save file");
    const a = document.createElement("a");
    a.style.display = "none";
    a.href = url;
    // the filename you want
    a.download = `${saveName ? saveName : "resume"}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}

export async function downloadDocx(cvJson) {
    // const cv = previewForDownload();
    if (!cvJson) return;
    try {
        const { generateDocx } = await import("../../exportengines/docxHandler.js");
        await generateDocx(cvJson, true);
    } catch (error) {
        console.error("Word export failed:", error);
        alert("Could not export Word document. Please try again.");
    }
}

export async function downloadPDF() {
    //   if (!previewForDownload()) return;
    const url = document.getElementById("pdf-embed").getAttribute("data");
    if (!url) {
        const error = document.getElementById("preview-error");
        const message = "The PDF preview is unavailable. Select Update and try again.";
        if (error) error.textContent = message;
        else alert(message);
        return;
    }
    const saveName = prompt("Enter a name for your save file");
    const link = document.createElement("a");
    link.href = url;
    link.download = `${saveName ? saveName : "resume"}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
}

export function loadCoverLetter(coverLetter) {
    const cover_letter = document.querySelector("#Cover-letter");
    CoverLetter_Obj = coverLetter && typeof coverLetter === "object" ? coverLetter : {
        header: {}, greeting: "", openingParagraph: "", bodyParagraphs: [], closingParagraph: "", signOff: ""
    };
    if (typeof CoverLetter_Obj.text === "string") {
        cover_letter.value = CoverLetter_Obj.text;
        cover_letter.dispatchEvent(new Event("change"));
        return;
    }
    const {
        header = {},
        greeting,
        openingParagraph,
        bodyParagraphs = [],
        closingParagraph,
        signOff,
    } = CoverLetter_Obj;

    // Format header lines
    const senderLines = [
        header.name,
        header.location,
        header.phone,
        header.email,
    ];
    const recipientLines = [header.recipientName, header.recipientTitle, header.companyName, header.companyAddress];

    // Format body paragraphs with line breaks between each
    const body = [openingParagraph, ...bodyParagraphs, closingParagraph]
        .filter(Boolean) // Remove empty strings/nulls
        .map((p) => p.trim())
        .join("\n\n");

    // Final assembly
    const letter = [
        senderLines.filter(Boolean).join("\n"),
        header.date,
        recipientLines.filter(Boolean).join("\n"),
        greeting,
        body,
        signOff,
    ].filter(Boolean).join("\n\n");

    // Assign to textarea (assumes a textarea with id="coverLetterTextarea")
    if (cover_letter) {
        cover_letter.value = letter;
        cover_letter.dispatchEvent(new Event("change"));
    } else {
        console.warn("Textarea with id 'coverLetterTextarea' not found.");
    }
}

function escapeFieldValue(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
}

export async function loadHtml(obj) {
    // const obj = getObject()
    const languageSelect = document.getElementById("language");
    document.querySelectorAll(".skills-entry, .experience-entry, .project-entry, .education-entry, .certificate-entry").forEach((entry) => {
        entry.querySelectorAll("input, textarea").forEach((field) => { field.value = ""; });
    });
    if (obj.language && Array.from(languageSelect.options).some((option) => option.value === obj.language)) {
        languageSelect.value = obj.language;
    }
    document.getElementById("name").value = obj.name || "";
    document.getElementById("email").value = obj.email || "";
    document.getElementById("phone").value = obj.phone || "";
    document.getElementById("location").value = obj.location || "";
    document.getElementById("linkedin").value = obj.linkedin || "";
    document.getElementById("github").value = obj.github || "";
    document.getElementById("website").value = obj.website || "";
    document.getElementById("summary").value = obj.summary || "";

    document.getElementById("linkedin_placeholder").value = obj.linkedin_placeholder || "";
    document.getElementById("github_placeholder").value = obj.github_placeholder || "";
    document.getElementById("website_placeholder").value = obj.website_placeholder || "";

    const{loadImageFromData} = await import("../../imageHandler.js");
    // Load profile image using ImageHandler module
    loadImageFromData(obj);

    // Delete all existing skill entries
    const skillEntries = document.querySelectorAll(".skills-entry");
    skillEntries.forEach((entry, index) => {
        if (index != 0) entry.remove();
    });

    const skills = obj.skills || [];
    skills.map((skill, index) => {
        if (index == 0) {
            const inputs = document
                .querySelector(".skills-entry")
                .querySelectorAll("input, textarea");
            inputs[0].value = skill.skill;
            inputs[1].value = skill.description;
        } else {
            const newEntry = document.createElement("div");
            newEntry.className = "skills-entry space-y-4 mt-6";
            newEntry.innerHTML = `
          <input type="text" placeholder="Skill Name" class="w-full p-2 border rounded" value="${escapeFieldValue(skill.skill)}">
          <input type="text" placeholder="Description" class="w-full p-2 border rounded" value="${escapeFieldValue(skill.description)}">
          <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="skills-fields">
            Delete
          </button>
        `;
            document.getElementById("skills-fields").appendChild(newEntry);
        }
    });

    // Delete all existing experience entries
    const experienceEntries = document.querySelectorAll(".experience-entry");
    experienceEntries.forEach((entry, index) => {
        if (index != 0) entry.remove();
    });

    const exps = obj.experiences || [];
    exps.map((exp, index) => {
        if (index == 0) {
            const inputs = document
                .querySelector(".experience-entry")
                .querySelectorAll("input, textarea");
            inputs[0].value = exp.position;
            inputs[1].value = exp.company;
            inputs[2].value = exp.location;
            inputs[3].value = exp.dates;
            inputs[4].value = exp.bullets;
        } else {
            const newEntry = document.createElement("div");
            newEntry.className = "experience-entry";
            newEntry.innerHTML = `
          <input type="text" placeholder="Position" class="w-full p-2 border rounded" value="${escapeFieldValue(exp.position)}">
          <input type="text" placeholder="Company" class="w-full p-2 border rounded mt-2" value="${escapeFieldValue(exp.company)}">
          <input type="text" placeholder="Location" class="w-full p-2 border rounded mt-2" value="${escapeFieldValue(exp.location)}">
          <input type="text" placeholder="Dates" class="w-full p-2 border rounded mt-2" value="${escapeFieldValue(exp.dates)}">
          <textarea placeholder="Bullet points (one per line)" class="w-full p-2 border rounded mt-2 h-24">${escapeFieldValue(exp.bullets)}</textarea>
          <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="experience-fields">
            Delete
          </button>
        `;
            document.getElementById("experience-fields").appendChild(newEntry);
        }
    });

    // Delete all existing project entries
    const projectEntries = document.querySelectorAll(".project-entry");
    projectEntries.forEach((entry, index) => {
        if (index != 0) entry.remove();
    });

    const projs = obj.projects || [];
    projs.map((proj, index) => {
        if (index == 0) {
            const inputs = document
                .querySelector(".project-entry")
                .querySelectorAll("input, textarea");
            inputs[0].value = proj.projectName;
            inputs[1].value = proj.projectLink;
            inputs[2].value = proj.bullets;
        } else {
            const newEntry = document.createElement("div");
            newEntry.className = "project-entry";
            newEntry.innerHTML = `
      <input type="text" placeholder="Project Name" class="w-full p-2 border rounded" value="${escapeFieldValue(proj.projectName)}">
      <input type="text" placeholder="Link" class="w-full p-2 border rounded mt-2" value="${escapeFieldValue(proj.projectLink)}">
      <textarea placeholder="Bullet points (one per line)" class="w-full p-2 border rounded mt-2 h-24">${escapeFieldValue(proj.bullets)}</textarea>
      <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="project-fields">
        Delete
      </button>
    `;
            document.getElementById("project-fields").appendChild(newEntry);
        }
    });

    // Delete all existing certificate entries
    const certificateEntries = document.querySelectorAll(".certificate-entry");
    certificateEntries.forEach((entry, index) => {
        if (index != 0) entry.remove();
    });

    const certs = obj.certificates || [];
    certs.map((cert, index) => {
        if (index == 0) {
            const inputs = document
                .querySelector(".certificate-entry")
                .querySelectorAll("input, textarea");
            inputs[0].value = cert.certName;
            inputs[1].value = cert["issuer/description"];
            inputs[2].value = cert.certDate;
        } else {
            const newEntry = document.createElement("div");
            newEntry.className = "certificate-entry space-y-4 mt-6";
            newEntry.innerHTML = `
      <input type="text" placeholder="Certification Name" class="w-full p-2 border rounded" value="${escapeFieldValue(cert.certName)}">
      <input type="text" placeholder="Issuer/Description" class="w-full p-2 border rounded" value="${escapeFieldValue(cert['issuer/description'])}">
      <input type="text" placeholder="Certification Date" class="w-full p-2 border rounded" value="${escapeFieldValue(cert.certDate)}">
      <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="certificate-fields">
        Delete
      </button>
    `;
            document.getElementById("certificate-fields").appendChild(newEntry);
        }
    });

    // Delete all existing education entries
    const educationEntries = document.querySelectorAll(".education-entry");
    educationEntries.forEach((entry, index) => {
        if (index != 0) entry.remove();
    });

    const edus = obj.educations || [];
    edus.map((edu, index) => {
        if (index == 0) {
            const inputs = document
                .querySelector(".education-entry")
                .querySelectorAll("input, textarea");
            inputs[0].value = edu.university;
            inputs[1].value = edu.degree;
            inputs[2].value = edu.gpa;
            inputs[3].value = edu.graduationDate;
        } else {
            const newEntry = document.createElement("div");
            newEntry.className = "education-entry space-y-4 mt-6";
            newEntry.innerHTML = `
      <input type="text" placeholder="University" class="w-full p-2 border rounded" value="${escapeFieldValue(edu.university)}">
      <input type="text" placeholder="Degree" class="w-full p-2 border rounded" value="${escapeFieldValue(edu.degree)}">
      <input type="text" placeholder="GPA (optional)" class="w-full p-2 border rounded" value="${escapeFieldValue(edu.gpa)}">
      <input type="text" placeholder="Graduation Date" class="w-full p-2 border rounded" value="${escapeFieldValue(edu.graduationDate)}">
      <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="education-fields">
        Delete
      </button>
    `;
            document.getElementById("education-fields").appendChild(newEntry);
        }
    });
}

export async function getObject() {
    const name = document.getElementById("name")?.value;
    const email = document.getElementById("email")?.value;
    const phone = document.getElementById("phone")?.value;
    const location = document.getElementById("location")?.value;
    const linkedin = document.getElementById("linkedin")?.value;
    const linkedin_placeholder = document.getElementById("linkedin_placeholder")?.value;
    const github = document.getElementById("github")?.value;
    const github_placeholder = document.getElementById("github_placeholder")?.value;
    const website = document.getElementById("website")?.value;
    const website_placeholder = document.getElementById("website_placeholder")?.value;
    const summary = document.getElementById("summary")?.value;
    const language = document.getElementById("language")?.value;
    const cover_letter = document.querySelector("#Cover-letter")?.value;
    const experiences = Array.from(
        document.querySelectorAll(".experience-entry")
    ).map((entry, index) => {
        const fields = entry.querySelectorAll("input, textarea");
        const position = fields[0].value;
        const company = fields[1].value;
        const location = fields[2].value;
        const dates = fields[3].value;
        const bullets = fields[4].value;
        console.log(index, fields);
        return { position, company, location, dates, bullets };
    });
    const projects = Array.from(document.querySelectorAll(".project-entry")).map(
        (entry) => {
            const fields = entry.querySelectorAll("input, textarea");
            const projectName = fields[0].value;
            const projectLink = fields[1].value;
            const bullets = fields[2].value;
            return { projectName, projectLink, bullets };
        }
    );
    const skills = Array.from(document.querySelectorAll(".skills-entry")).map(
        (entry) => {
            const fields = entry.querySelectorAll("input, textarea");
            const skill = fields[0].value;
            const description = fields[1].value;
            return { skill, description };
        }
    );
    const educations = Array.from(
        document.querySelectorAll(".education-entry")
    ).map((entry) => {
        const fields = entry.querySelectorAll("input");
        const university = fields[0].value;
        const degree = fields[1].value;
        const gpa = fields[2].value;
        const graduationDate = fields[3].value;
        return { university, degree, gpa, graduationDate };
    });
    const certificates = Array.from(
        document.querySelectorAll(".certificate-entry")
    ).map((entry) => {
        const fields = entry.querySelectorAll("input");
        const certName = fields[0].value;
        const issuer = fields[1].value;
        const certDate = fields[2].value;
        return { certName, "issuer/description": issuer, certDate };
    })

    const { getImageData } = await import("../../imageHandler.js");
    // Get image data from ImageHandler module
    const imageData = getImageData();

    const obj = {
        cv: {
            name,
            email,
            phone,
            language,
            location,
            linkedin,
            linkedin_placeholder,
            github,
            github_placeholder,
            website,
            website_placeholder,
            summary,
            experiences,
            projects,
            skills,
            educations,
            certificates,
            ...imageData,
        },
        coverLetter: { ...CoverLetter_Obj, text: cover_letter },
    };
    console.log("get object", obj);
    return obj;
}

export async function updatePreview() {
    try {
        const object = await getObject();
        console.log("update preview with object", object);
        const { generatePDF } = await import("../../exportengines/pdfHandler.js");
        await generatePDF(object.cv);
        const error = document.getElementById("preview-error");
        if (error) error.textContent = "";
    }
    catch (error) {
        console.error("Could not update the PDF preview:", error);
        const message = document.getElementById("preview-error");
        if (message) message.textContent = "Could not update the PDF preview. The previous version is unchanged. Check your CV and try Update preview.";
        else throw error;
    } finally {
        // previewRunning = false;
    }
}

