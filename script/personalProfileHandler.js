import { slot_data, profile_data } from "./constants/profile.js"

export function mapObject_profile(obj_cv) {
    const keys = Object.keys(profile_data);
    const temp = {};
    keys.forEach(key => {
        temp[key] = obj_cv["cv"][key] || '';
    })
    return temp;
}

export function mapObject_cv(obj_profile, obj_cv) {
    const keys = Object.keys(profile_data);
    keys.forEach(key => {
        obj_cv["cv"][key] = obj_profile[key] || '';
    })
    console.log("obj_cv: ", obj_cv)
    return obj_cv;
}

export function deleteProfile(slot_idx) {
    slot_data[slot_idx] = ""
    const profileOptions = document.getElementById("profile-select").querySelectorAll("option");
    profileOptions[slot_idx + 1].innerText = `${slot_idx + 1}`;
    localStorage.setItem('profileData', JSON.stringify(slot_data));
    document.getElementById("profile-label").innerText = `Profile in slot ${slot_idx + 1} deleted`;
}

export function saveProfileToStorage(slot_idx, obj) {
    slot_data[slot_idx] = obj
    console.log("slot_data: ", slot_data)
    const profileOptions = document.getElementById("profile-select").querySelectorAll("option");
    profileOptions[slot_idx + 1].innerText = `${obj.name} - ${obj.language}`;
    localStorage.setItem('profileData', JSON.stringify(slot_data));
    document.getElementById("profile-label").innerText = `Profile saved to slot ${slot_idx + 1}`;
}

export function loadProfile(slot_idx) {
    document.getElementById("profile-select").value = slot_idx;
    document.getElementById("profile-label").innerText = `Profile loaded from slot ${slot_idx + 1}`;
    return slot_data[slot_idx]
}