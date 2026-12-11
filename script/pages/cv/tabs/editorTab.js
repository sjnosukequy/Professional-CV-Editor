import { save_slots, slot_data } from "../../../constants/profile.js"
import { getObject, loadHtml, updatePreview } from "../../main/globalFunc.js"

function initializeProfileHandler() {
    for (let i = 0; i < save_slots; i++) {
        slot_data.push("")
    }
    const storedData = loadProfilesFromStorage();
    const profileSelect = document.getElementById("profile-select");
    console.log("storedData: ", !storedData, storedData)
    if (!storedData)
        localStorage.setItem('profileData', JSON.stringify(slot_data));
    else
        slot_data.splice(0, slot_data.length, ...storedData)
    for (let i = 0; i < save_slots; i++) {
        const option = document.createElement("option");
        option.value = i;
        if (slot_data[i])
            option.innerText = `${slot_data[i].name} - ${slot_data[i].language}`;
        else
            option.innerText = `${i + 1}`;
        profileSelect.appendChild(option);
    }
    console.log("slot_data: ", slot_data)
}

function loadProfilesFromStorage() {
    try {
        return JSON.parse(localStorage.getItem('profileData'));
    }
    catch (e) {
        console.error("Error loading profile data from storage:", e);
        return null
    }
}

function profileEventListener() {
    function selectedProfileSlot() {
        const index = Number.parseInt(document.getElementById("profile-select").value, 10);
        if (!Number.isInteger(index) || index < 0 || index >= 7) {
            document.getElementById("profile-label").innerText = "Choose a profile slot first.";
            return null;
        }
        return index;
    }
    document.getElementById("save-profile").addEventListener("click", async () => {
        const languageSelect = document.getElementById("language");
        const { saveProfileToStorage, mapObject_profile } = await import("../../../personalProfileHandler.js");
        const profile_idx = selectedProfileSlot();
        if (profile_idx === null) return;
        console.log("profile_idx: ", profile_idx);
        const obj = await getObject();
        obj["cv"]['language'] = languageSelect.value;
        const temp_obj = mapObject_profile(obj);
        // console.log(temp_obj);
        saveProfileToStorage(profile_idx, temp_obj);
    });
    document.getElementById("load-profile").addEventListener("click", async () => {
        const profile_idx = selectedProfileSlot();
        if (profile_idx === null) return;
        const obj_cv = await getObject();
        const { loadProfile, mapObject_cv } = await import("../../../personalProfileHandler.js");
        const obj_profile = loadProfile(profile_idx);
        if (!obj_profile) {
            document.getElementById("profile-label").innerText = "This profile slot is empty.";
            return;
        }
        console.log(obj_cv, obj_profile);
        const obj_final = mapObject_cv(obj_profile, obj_cv);
        await loadHtml(obj_final.cv);
        await updatePreview();
    })
    document.getElementById("delete-profile").addEventListener("click", async () => {
        const { deleteProfile } = await import("../../../personalProfileHandler.js");
        const profile_idx = selectedProfileSlot();
        if (profile_idx === null) return;
        deleteProfile(profile_idx);
    })
}

async function deleteBlock(btn, containerId) {
    const container = document.getElementById(containerId);
    // Count only the block entries (child elements)
    if (container.children.length > 1) {
        btn.parentElement.remove();
        await updateAfterBlockChange();
    } else {
        alert("At least one block must remain in this section.");
    }
}

async function addExperience() {
    const newEntry = document.createElement("div");
    newEntry.className = "experience-entry";
    newEntry.innerHTML = `
      <input type="text" placeholder="Position" class="w-full p-2 border rounded">
      <input type="text" placeholder="Company" class="w-full p-2 border rounded mt-2">
      <input type="text" placeholder="Location (optional)" class="w-full p-2 border rounded mt-2">
      <input type="text" placeholder="Dates" class="w-full p-2 border rounded mt-2">
      <textarea placeholder="Bullet points (one per line)" class="w-full p-2 border rounded mt-2 h-24"></textarea>
      <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="experience-fields">
        Delete
      </button>
    `;
    document.getElementById("experience-fields").appendChild(newEntry);
    await updateAfterBlockChange();
}

async function addEducation() {
    const newEntry = document.createElement("div");
    newEntry.className = "education-entry space-y-4 mt-6";
    newEntry.innerHTML = `
      <input type="text" placeholder="University" class="w-full p-2 border rounded">
      <input type="text" placeholder="Degree" class="w-full p-2 border rounded">
      <input type="text" placeholder="GPA (optional)" class="w-full p-2 border rounded">
      <input type="text" placeholder="Graduation Date" class="w-full p-2 border rounded">
      <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="education-fields">
        Delete
      </button>
    `;
    document.getElementById("education-fields").appendChild(newEntry);
    await updateAfterBlockChange();
}

async function addCertificate() {
    const newEntry = document.createElement("div");
    newEntry.className = "certificate-entry space-y-4 mt-6";
    newEntry.innerHTML = `
      <input type="text" placeholder="Certification Name" class="w-full p-2 border rounded" />
      <input type="text" placeholder="Issuer/Description" class="w-full p-2 border rounded" />
      <input type="text" placeholder="Certification Date" class="w-full p-2 border rounded" />
      <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="certificate-fields">
        Delete
      </button>
    `;
    document.getElementById("certificate-fields").appendChild(newEntry);
    await updateAfterBlockChange();
}

async function addProject() {
    const newEntry = document.createElement("div");
    newEntry.className = "project-entry";
    newEntry.innerHTML = `
      <input type="text" placeholder="Project Name" class="w-full p-2 border rounded">
      <input type="text" placeholder="Link (optional)" class="w-full p-2 border rounded mt-2">
      <textarea placeholder="Bullet points (one per line)" class="w-full p-2 border rounded mt-2 h-24"></textarea>
      <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="project-fields">
        Delete
      </button>
    `;
    document.getElementById("project-fields").appendChild(newEntry);
    await updateAfterBlockChange();
}

async function addSkill() {
    const newEntry = document.createElement("div");
    newEntry.className = "skills-entry space-y-4 mt-6";
    newEntry.innerHTML = `
      <input type="text" placeholder="Skill Name" class="w-full p-2 border rounded">
      <textarea placeholder="Description" class="w-full p-2 border rounded"></textarea>
      <button class="delete-btn btn btn-error text-white px-2 py-1 rounded mt-2" data-container="skills-fields">
        Delete
      </button>
    `;
    document.getElementById("skills-fields").appendChild(newEntry);
   await updateAfterBlockChange();
}

async function updateAfterBlockChange() {
    await updatePreview();
}

// Initialize all event listeners for buttons
function initializeEventListeners() {
    document
        .getElementById("update-btn")
        ?.addEventListener("click", async () => await updatePreview());

    // Add section buttons
    document
        .getElementById("add-skill-btn")
        ?.addEventListener("click", async () => await addSkill());
    document
        .getElementById("add-experience-btn")
        ?.addEventListener("click", async () => await addExperience());
    document
        .getElementById("add-project-btn")
        ?.addEventListener("click", async () => await addProject());
    document
        .getElementById("add-education-btn")
        ?.addEventListener("click", async () => await addEducation());
    document
        .getElementById("add-certificate-btn")
        ?.addEventListener("click", async () => await addCertificate());

    // Delete buttons event delegation
    document.body.addEventListener("click", function (e) {
        if (e.target.classList.contains("delete-btn")) {
            const container = e.target.getAttribute("data-container");
            deleteBlock(e.target, container);
        }
    });
}


export function initializeEditorTab() {
    const imageInput = document.getElementById('profile-image');
    if (imageInput) {
        imageInput.addEventListener('change', async (event) => {
            const { handleImageUpload } = await import("../../../imageHandler.js");
            handleImageUpload(event);
        });
    }

    const removeButton = document.getElementById('remove-image');
    if (removeButton) {
        removeButton.addEventListener('click', async (event) => {
            const { removeProfileImage } = await import("../../../imageHandler.js");
            removeProfileImage(event);
        });
    }

    initializeProfileHandler();

    // Initialize event listeners when DOM is loaded
    initializeEventListeners();

    profileEventListener();
}