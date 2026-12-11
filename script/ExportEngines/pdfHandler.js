import { jsPDF } from "../../libs/jspdf.js";
import { MdTextRender } from '../../libs/jspdf-md-renderer.js'

import {
    addImageToPDF,
    getImageBottomPosition,
    hasImage,
} from "../imageHandler.js";

// Helper functions for PDF generation using object data
function getPersonalInfoFromObj(obj) {
    const data = [];
    if (obj.location) data.push(obj.location);
    if (obj.email) data.push(obj.email);
    if (obj.phone) data.push(obj.phone);
    return data.join(" • ");
}

function getPersonalInfo2FromObj(obj) {
    const data = [];
    if (obj.github || obj.github_placeholder) {
        if (obj.github_placeholder) {
            data.push(obj.github_placeholder);
        } else if (obj.github) {
            data.push(obj.github);
        }
    }
    if (obj.website || obj.website_placeholder) {
        if (obj.website_placeholder) {
            data.push(obj.website_placeholder);
        } else if (obj.website) {
            data.push(obj.website);
        }
    }
    if (obj.linkedin || obj.linkedin_placeholder) {
        if (obj.linkedin_placeholder) {
            data.push(obj.linkedin_placeholder);
        } else if (obj.linkedin) {
            data.push(obj.linkedin);
        }
    }
    return data.join(" • ");
}

// Generate a selectable PDF using jsPDF text functions
export async function generatePDF(obj, save = false) {
    // const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        orientation: "p",
        unit: "pt",
        format: "a4",
        putOnlyUsedFonts: true,
    });
    const padding = 5;
    const paddinExtra = 2;
    let marginLeft = 40;
    let y = 40;
    const lineHeight = 16;
    var midPage = doc.internal.pageSize.getWidth() / 2;
    let marginRight = doc.internal.pageSize.getWidth() - 30;
    let marginBottom = doc.internal.pageSize.getHeight() - 30;
    let marginTop = 40;
    let deliminator = ' | '
    let deliminatorLength = doc.getStringUnitWidth(deliminator) * 10
    console.log(
        doc.internal.getLineHeight(),
        doc.internal.getLineHeightFactor(),
        doc.internal.pageSize.getWidth(),
        doc.internal.pageSize.getHeight()
    );
    // const obj = getObject()

    let fonts;
    if (obj.language === "Japanese") {
        fonts = await Promise.all([
            import("../../fonts/NotoSansJP-Regular-normal.js"),
            import("../../fonts/NotoSansJP-Bold-normal.js"),
        ]);
    } else if (obj.language === "Korean") {
        fonts = await Promise.all([
            import("../../fonts/NotoSansKR-Regular-normal.js"),
            import("../../fonts/NotoSansKR-Bold-normal.js"),
        ]);
    } else if (obj.language === "Chinese") {
        fonts = await Promise.all([
            import("../../fonts/NotoSansSC-Regular-normal.js"),
            import("../../fonts/NotoSansSC-Bold-normal.js"),
        ]);
    } else {
        fonts = await Promise.all([
            import("../../fonts/calibri-normal.js"),
            import("../../fonts/calibri-bold.js"),
        ]);
    }
    doc.addFileToVFS("NotoSans-normal.ttf", fonts[0].default);
    doc.addFileToVFS("NotoSans-bold.ttf", fonts[1].default);
    doc.addFont("NotoSans-normal.ttf", "NotoSans", "normal");
    doc.addFont("NotoSans-bold.ttf", "NotoSans", "bold");

    // const fonts = doc.getFontList();
    // console.log(fonts);

    async function renderMd(doc, rawText, x, y, splitToSize, fontSize, convertY = true) {
        if (convertY) {
            y = y - lineHeight + padding + paddinExtra;
        }
        const result = await MdTextRender(doc, rawText, {
            cursor: {
                x: x,
                y: y
            },
            font: {
                regular: { name: "NotoSans", style: "normal" },
                bold: { name: "NotoSans", style: "bold" }
            },
            page: {
                margin: {
                    left: marginLeft,
                    right: marginRight - marginLeft - splitToSize
                },
                defaultFontSize: fontSize
            },
            list: {
                bulletChar: "•      ",
                indentSize: 0,
                itemSpacing: 0
            },
            spacing: {
                betweenListItems: 0,
                afterList: 0
            }
        })
        return {
            currentX: x,
            ...result
        }
    }

    // Utility function to add wrapped text
    function addWrappedText(text, x, y, maxWidth) {
        const lines = doc.splitTextToSize(text, maxWidth);
        doc.text(lines, x, y);
        return lines.length;
    }

    function checkAndAddPagePar(y) {
        if (y > marginBottom) {
            console.log("adding page");
            doc.addPage("a4", "p");
            y = marginTop;
        }
        return y;
    }

    function checkAndAddPage() {
        if (y > marginBottom) {
            console.log("adding page");
            doc.addPage("a4", "p");
            y = marginTop;
        }
    }

    // information string function
    function formatOutput(temp, placeholder, link) {
        if (temp) {
            if (placeholder)
                if (link)
                    return `${deliminator}[${placeholder}](${link})`;
                else
                    return `${deliminator}${placeholder}`;
            if (link) return `${deliminator}${link}`;
        } else {
            if (placeholder)
                if (link)
                    return `[${placeholder}](${link})`;
                else
                    return `${placeholder}`;
            if (link) return `${link}`;
        }
        return "";
    }

    function formatOutputRaw(temp, placeholder, link) {
        if (temp) {
            if (placeholder)
                return `${deliminator}${placeholder}`;
            if (link) return `${deliminator}${link}`;
        } else {
            if (placeholder)
                return `${placeholder}`;
            if (link) return `${link}`;
        }
        return "";
    }

    function formatOutputNoDot(placeholder, link) {
        if (placeholder) return `${placeholder}`;
        if (link) return `${link}`;
        return "";
    }

    // Add profile image if available - treated as absolute positioned element
    let headerStartY = y; // Save starting position for header

    // Use ImageHandler module to add image to PDF
    const imageInfo = addImageToPDF(doc, marginLeft, y, obj.profileImage || null, obj.profileImageType || null);
    const imageWidth = imageInfo.width;
    const imageHeight = imageInfo.height;
    const ImageMarginRight = marginLeft + imageWidth + padding + lineHeight / 2; // Margin after image

    const personalInfo = getPersonalInfoFromObj(obj);
    const personalInfo2 = getPersonalInfo2FromObj(obj);
    let personalInfoY = y + lineHeight + padding;



    if (hasImage(obj.profileImage || null)) {
        // Personal Information 
        const name = obj.name || "Your Name";
        const objName = await renderMd(doc, `**${name}**`, ImageMarginRight, y, 480, 16)
        y += (objName.endY - y);
        y += lineHeight - padding;
        checkAndAddPage();

        // Place Personal Info right of the image
        if (personalInfo) {
            let location = obj.location;
            let email = obj.email;
            let phone = obj.phone;

            // location
            let content = formatOutputRaw("", "", location);
            // email
            content += formatOutputRaw(content, "", email);
            // phone
            content += formatOutputRaw(content, "", phone);

            const objPersonalInfo = await renderMd(doc, `${content}`, ImageMarginRight, y, 480, 10)
            y += (objPersonalInfo.endY - y);
            y += lineHeight - padding;
            checkAndAddPage();
        }

        if (personalInfo2) {
            let github = obj.github;
            let website = obj.website;
            let linkedin = obj.linkedin;
            let linkedin_placeholder = obj.linkedin_placeholder;
            let github_placeholder = obj.github_placeholder;
            let website_placeholder = obj.website_placeholder;

            // github
            let content = formatOutput("", github_placeholder, github);
            // website
            content += formatOutput(content, website_placeholder, website);
            // linkedin
            content += formatOutput(content, linkedin_placeholder, linkedin);


            const objPersonal2 = await renderMd(doc, `${content}`, ImageMarginRight, y, 480, 10)
            y += (objPersonal2.endY - y);
            y += lineHeight - padding;
            checkAndAddPage();
        }
    }
    else {
        const name = obj.name || "Your Name";
        const nameLength = doc.getStringUnitWidth(name) * 16;
        const objName = await renderMd(doc, `**${name}**`, midPage - nameLength / 2, y, 480, 16)
        y += (objName.endY - y);
        y += lineHeight - padding;
        checkAndAddPage();

        // centered Personal Info
        if (personalInfo) {
            let location = obj.location;
            let email = obj.email;
            let phone = obj.phone;

            // location
            let content = formatOutputRaw("", "", location);
            // email
            content += formatOutputRaw(content, "", email);
            // phone
            content += formatOutputRaw(content, "", phone);

            let tempLength = doc.getStringUnitWidth(content) * 10;
            const middlePoint = midPage - (tempLength / 2)

            const objPersonalInfo = await renderMd(doc, `${content}`, middlePoint, y, 480, 10)
            y += (objPersonalInfo.endY - y);
            y += lineHeight - padding;
            checkAndAddPage();
        }

        if (personalInfo2) {

            let github = obj.github;
            let website = obj.website;
            let linkedin = obj.linkedin;
            let linkedin_placeholder = obj.linkedin_placeholder;
            let github_placeholder = obj.github_placeholder;
            let website_placeholder = obj.website_placeholder;

            // github
            let content = formatOutput("", github_placeholder, github);
            let temp = formatOutputRaw("", github_placeholder, github);
            // website
            content += formatOutput(content, website_placeholder, website);
            temp += formatOutputRaw(temp, website_placeholder, website);
            // linkedin
            content += formatOutput(content, linkedin_placeholder, linkedin);
            temp += formatOutputRaw(temp, linkedin_placeholder, linkedin);

            let tempLength = doc.getStringUnitWidth(temp) * 10;
            const middlePoint = midPage - (tempLength / 2)

            const objPersonal2 = await renderMd(doc, `${content}`, middlePoint, y, 480, 10)
            y += (objPersonal2.endY - y);
            y += lineHeight - padding;
            checkAndAddPage();
        }
    }

    // If no personal info was displayed, set personalInfoY to continue from name
    if (!personalInfo && !personalInfo2) {
        personalInfoY = headerStartY + lineHeight + padding;
    }

    // Set y position to continue below the header (image + personal info)
    if (hasImage(obj.profileImage || null)) {
        const imageBottom = getImageBottomPosition(
            headerStartY,
            imageHeight,
            lineHeight + padding,
            obj.profileImage || null
        );
        console.log("imageBottom", imageBottom, "|", personalInfoY);
        y = Math.max(personalInfoY, imageBottom);
    }

    // Summary
    // const summary = document.getElementById('summary').value;
    const summary = obj.summary;
    if (summary.trim()) {
        doc.setFont("NotoSans", "bold");
        doc.setFontSize(14);
        doc.text("Summary", marginLeft, y);
        doc.line(marginLeft, y + 5, marginRight, y + 5);
        y += lineHeight + padding;
        checkAndAddPage();

        doc.setFont("NotoSans", "normal");
        doc.setFontSize(10);

        const summaryLines = doc.splitTextToSize(summary, 520);
        doc.text(summary, marginLeft, y, {
            align: "justify",
            maxWidth: 520,
            lineHeightFactor: 1.375,
        });
        for (let i = 0; i < summaryLines.length; i++) {
            // doc.text(summaryLines[i], marginLeft, y, {align: "justify", maxWidth: 500});
            y += lineHeight;
            if (i == summaryLines.length - 1) y += 5;
            checkAndAddPage();
        }
        // console.log(summaryLines)
    }

    // Skills Section
    const skillsEntries = obj.skills;
    if (skillsEntries.length) {
        const check = obj.skills;
        if (check[0].skill || check[0].description) {
            doc.setFont("NotoSans", "bold");
            doc.setFontSize(14);
            doc.text("Skills", marginLeft, y);
            doc.line(marginLeft, y + 5, marginRight, y + 5);
            y += lineHeight + padding;
            checkAndAddPage();

            for (const [index, entry] of skillsEntries.entries()) {
                const skill = entry.skill;
                const description = entry.description;
                doc.setFontSize(10);
                let temp = skill ? `**${skill.trim()}**` : "";
                temp +=
                    temp && description
                        ? `: ${description.trim()}`
                        : description
                            ? `${description.trim()}`
                            : "";
                let startX = marginLeft;

                const obj = await renderMd(doc, temp.trim(), startX, y, 500, 10)
                console.log(obj);
                y += (obj.endY - y);
                y += lineHeight - padding;
                if (index != skillsEntries.length - 1 || y < marginBottom)
                    checkAndAddPage();
            };
        }
    }

    // Experience Section
    const experienceEntries = obj.experiences;
    if (experienceEntries.length) {
        const check = obj.experiences;
        if (
            check[0].position ||
            check[0].company ||
            check[0].location ||
            check[0].dates ||
            check[0].bullets
        ) {
            doc.setFont("NotoSans", "bold");
            doc.setFontSize(14);
            y += padding + paddinExtra;
            checkAndAddPage();
            doc.text("Experience", marginLeft, y);
            doc.line(marginLeft, y + 5, marginRight, y + 5);
            y += lineHeight + padding;
            checkAndAddPage();


            for (const [index, entry] of experienceEntries.entries()) {
                const position = entry.position;
                const company = entry.company;
                const location = entry.location;
                const dates = entry.dates;
                const bullets = entry.bullets.split("\n");

                doc.setFontSize(10);
                let temp = position ? `**${position.trim()}**` : "`<position>`";

                await renderMd(doc, temp.trim(), marginLeft, y, 480, 10)
                doc.text(dates, doc.internal.pageSize.getWidth() - 40, y, {
                    align: "right",
                });
                y += lineHeight;
                checkAndAddPage();

                // company and location
                temp = company ? `${company.trim()}` : "";
                temp +=
                    temp && location
                        ? ` - ${location.trim()}`
                        : location
                            ? `${location.trim()}`
                            : "";

                const obj = await renderMd(doc, temp.trim(), marginLeft, y, 480, 10)
                y += (obj.endY - y);
                y += lineHeight - padding;
                checkAndAddPage();

                doc.setFont("NotoSans", "normal");
                for (const [index, bullet] of bullets.entries()) {
                    if (bullet.trim()) {
                        const obj = await renderMd(doc, bullet, marginLeft, y, 480, 10)
                        y += (obj.endY - y);
                        y += lineHeight - padding;
                        checkAndAddPage()
                    }
                }
            };
        }
    }

    // Projects Section
    const projectEntries = obj.projects;
    if (projectEntries.length) {
        const check = obj.projects;
        if (check[0].projectName || check[0].projectLink || check[0].bullets) {
            doc.setFont("NotoSans", "bold");
            doc.setFontSize(14);
            y += padding + paddinExtra;
            checkAndAddPage();
            doc.text("Projects", marginLeft, y);
            doc.line(marginLeft, y + 5, marginRight, y + 5);
            y += lineHeight + padding;
            checkAndAddPage();


            for (const [index, entry] of projectEntries.entries()) {
                const projectName = entry.projectName;
                const projectLink = entry.projectLink;
                const bullets = entry.bullets.split("\n");
                doc.setFontSize(10);

                let temp = projectName.trim() ? `**${projectName.trim()}**` : "`<project name>`";

                const objProj = await renderMd(doc, temp, marginLeft, y, 480, 10)
                y += (objProj.endY - y);
                y += lineHeight - padding;
                checkAndAddPage()

                if (projectLink.trim()) {
                    const objLink = await renderMd(doc, projectLink.trim(), marginLeft, y, 480, 10)
                    y += (objLink.endY - y);
                    y += lineHeight - padding;
                    checkAndAddPage()
                }

                for (const [index, bullet] of bullets.entries()) {
                    if (bullet.trim()) {
                        const obj = await renderMd(doc, bullet, marginLeft, y, 480, 10)
                        y += (obj.endY - y);
                        y += lineHeight - padding;
                        checkAndAddPage()
                    }
                }
            };
        }
    }

    // Education Section
    const educationEntries = obj.educations;
    if (educationEntries.length) {
        if (
            obj.educations[0].university ||
            obj.educations[0].degree ||
            obj.educations[0].gpa ||
            obj.educations[0].graduationDate
        ) {
            doc.setFont("NotoSans", "bold");
            doc.setFontSize(14);
            y += padding + paddinExtra;
            checkAndAddPage();
            doc.text("Education", marginLeft, y);
            doc.line(marginLeft, y + 5, marginRight, y + 5);
            y += lineHeight + padding;
            checkAndAddPage();


            for (const [index, entry] of educationEntries.entries()) {
                // const fields = entry.querySelectorAll('input');
                // const university = fields[0].value;
                // const degree = fields[1].value;
                // const gpa = fields[2].value;
                // const graduationDate = fields[3].value;

                const university = entry.university;
                const degree = entry.degree;
                const gpa = entry.gpa;
                const graduationDate = entry.graduationDate;

                doc.setFontSize(10);
                let temp = university ? `**${university.trim()}**` : "`<university>`";
                await renderMd(doc, temp, marginLeft, y, 480, 10)

                doc.setFont("NotoSans", "normal");
                doc.text(graduationDate, marginRight, y, { align: "right" });
                y += lineHeight;
                checkAndAddPage();

                // degree and gpa
                temp = degree ? `${degree.trim()}` : "";
                temp += temp && gpa ? ` - ${gpa.trim()}` : gpa ? `${gpa.trim()}` : "";
                const objDegree = await renderMd(doc, temp, marginLeft, y, 480, 10)
                y += (objDegree.endY - y);
                y += lineHeight - padding;
                checkAndAddPage()
            };
        }
    }

    // Certifications Section
    const certificateEntries = obj.certificates;
    if (certificateEntries.length) {
        if (
            obj.certificates[0].certName ||
            obj.certificates[0]["issuer/description"]
        ) {
            doc.setFont("NotoSans", "bold");
            doc.setFontSize(14);
            y += padding + paddinExtra;
            checkAndAddPage();
            doc.text("Certificates", marginLeft, y);
            doc.line(marginLeft, y + 5, marginRight, y + 5);
            y += lineHeight + padding;
            checkAndAddPage();

            for (const [index, entry] of certificateEntries.entries()) {
                // const fields = entry.querySelectorAll('input');
                // const university = fields[0].value;
                // const degree = fields[1].value;
                // const gpa = fields[2].value;
                // const graduationDate = fields[3].value;

                const certName = entry.certName;
                const issuer = entry["issuer/description"];
                const certDate = entry.certDate;

                doc.setFontSize(10);
                let temp = certName ? `**${certName.trim()}**` : "`<cert name>`";
                await renderMd(doc, temp, marginLeft, y, 480, 10)

                doc.setFont("NotoSans", "normal");
                doc.text(certDate, marginRight, y, { align: "right" });
                if (issuer || index != certificateEntries.length - 1) {
                    y += lineHeight;
                    checkAndAddPage();
                }

                // issuer/description
                if (issuer) {
                    temp = issuer ? `${issuer.trim()}` : "";
                    const objIssuer = await renderMd(doc, temp, marginLeft, y, 480, 10)
                    y += (objIssuer.endY - y);
                    y += lineHeight - padding;
                    checkAndAddPage()
                }
            };
        }
    }

    const embed = document.querySelector("#pdf-embed");
    const oldUrl = embed.getAttribute("data");
    const previewUrl = doc.output("bloburl").toString();
    embed.setAttribute("data", previewUrl);
    const previewLink = document.querySelector("#open-pdf-preview");
    if (previewLink) {
        previewLink.href = previewUrl;
        previewLink.hidden = false;
    }
    const fallbackPreview = document.querySelector("#cv-preview-fallback");
    if (fallbackPreview) {
        fallbackPreview.hidden = true;
    }
    if (oldUrl && oldUrl.startsWith("blob:")) URL.revokeObjectURL(oldUrl);
    if (save) {
        const saveName = prompt("Enter a name for your save file");
        doc.save(`${saveName ? saveName : "resume"}.pdf`);
    }

    // Open the PDF in a new window (selectable text)
    // window.open(doc.output('bloburl'), '_blank');
}