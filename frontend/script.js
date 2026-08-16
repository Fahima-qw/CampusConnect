// Check whether a student is logged in

const loggedInStudent =
    localStorage.getItem("studentName");

const loggedInStudentId =
    localStorage.getItem("studentId");


if (
    !loggedInStudent ||
    !loggedInStudentId
) {

    window.location.href =
        "login.html";

}
// Display student information

const headerStudentName =
    document.getElementById(
        "headerStudentName"
    );

const headerStudentId =
    document.getElementById(
        "headerStudentId"
    );


if (headerStudentName) {

    headerStudentName.textContent =
        loggedInStudent;

}


if (headerStudentId) {

    headerStudentId.textContent =
        loggedInStudentId;

}
let reports = [];


const reportsContainer =
    document.getElementById("reportsContainer");


function displayReports(reportList) {

    reportsContainer.innerHTML = "";

    if (reportList.length === 0) {

        reportsContainer.innerHTML = `
            <p class="no-reports">
                No reports found.
            </p>
        `;

        return;
    }

    reportList.forEach(function (report) {

        const card = document.createElement("div");

        card.classList.add("item-card");

        card.innerHTML = `
            <span class="status ${report.type}">
                ${report.type.toUpperCase()}
            </span>

            <h3>${report.name}</h3>

            <p>
                <strong>Location:</strong>
                ${report.location}
            </p>

            <p>
                <strong>Date:</strong>
                ${report.date}
            </p>

            <p>
                ${report.description}
            </p>

            <button class="view-details-btn">
                View Details
            </button>
        `;

        const detailsButton =
            card.querySelector(".view-details-btn");

        detailsButton.addEventListener("click", function () {

            openDetails(report);

        });

        reportsContainer.appendChild(card);

    });
}

// Load reports from MongoDB

async function loadReports() {

    try {

        const response =
            await fetch("https://campusconnect-3-ih51.onrender.com/api/reports");
        if (!response.ok) {
            throw new Error("Failed to fetch reports");
        }

        reports = await response.json();

        displayReports(reports);

        updateDashboardStats();

    } catch (error) {

        console.error("Error loading reports:", error);

        reportsContainer.innerHTML = `
            <p class="error-message">
                Unable to load reports. Please try again.
            </p>
        `;
    }
}


loadReports();
function updateDashboardStats() {

    const totalReports =
        document.getElementById("totalReports");

    const lostReports =
        document.getElementById("lostReports");

    const foundReports =
        document.getElementById("foundReports");

    const matchReports =
        document.getElementById("matchReports");


    if (!totalReports) {
        return;
    }


    const total =
        reports.length;


    const lost =
        reports.filter(function (report) {

            return report.type === "lost";

        }).length;


    const found =
        reports.filter(function (report) {

            return report.type === "found";

        }).length;


    totalReports.textContent =
        total;

    lostReports.textContent =
        lost;

    foundReports.textContent =
        found;

    matchReports.textContent =
        0;

}


// Search

const searchInput =
    document.getElementById("searchInput");

const searchButton =
    document.getElementById("searchButton");


searchButton.addEventListener(
    "click",
    function () {

        const searchText =
            searchInput.value
                .toLowerCase()
                .trim();


        const filteredReports =
            reports.filter(function (report) {

                const name =
                    String(report.name || "")
                        .toLowerCase();

                const description =
                    String(report.description || "")
                        .toLowerCase();

                const location =
                    String(report.location || "")
                        .toLowerCase();

                const category =
                    String(report.category || "")
                        .toLowerCase();


                return (
                    name.includes(searchText) ||
                    description.includes(searchText) ||
                    location.includes(searchText) ||
                    category.includes(searchText)
                );

            });


        displayReports(filteredReports);

    }
);
searchInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            searchButton.click();

        }

    }
);

// Lost / Found filters

const filterButtons =
    document.querySelectorAll(".filter");


filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const selectedType =
            button.dataset.type;

        filterButtons.forEach(function (btn) {

            btn.classList.remove("active");

        });

        button.classList.add("active");


        if (selectedType === "all") {

            displayReports(reports);

        } else {

            const filteredReports =
                reports.filter(function (report) {

                    return report.type === selectedType;

                });

            displayReports(filteredReports);
        }

    });

});


// Submit Report Form

const reportForm =
    document.getElementById("reportForm");


reportForm.addEventListener("submit", async function (event) {

    event.preventDefault();


    const report = {

        name:
            document.getElementById("itemName").value,

        type:
            document.getElementById("itemType").value,

        category:
            document.getElementById("category").value,

        location:
            document.getElementById("location").value,

        date:
            document.getElementById("date").value,

        description:
            document.getElementById("description").value
    };


    try {

        const response =
            await fetch("https://campusconnect-3-ih51.onrender.com/api/reports", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(report)

            });


        if (!response.ok) {
            throw new Error("Failed to submit report");
        }


        const data =
            await response.json();


        console.log("Backend response:", data);


        // Reload reports from MongoDB

        await loadReports();


        // Clear the form

        reportForm.reset();


        // Show success message

        alert("Report submitted successfully!");


    } catch (error) {

        console.error(
            "Failed to send report:",
            error
        );

        alert(
            "Failed to submit report. Please try again."
        );
    }

});
// View Details Modal

const detailsModal =
    document.getElementById("detailsModal");

const closeDetailsBtn =
    document.getElementById("closeDetailsBtn");

const closeDetailsButton =
    document.getElementById("closeDetailsButton");


async function openDetails(report) {

    const detailsStatus =
        document.getElementById("detailsStatus");

    detailsStatus.textContent =
        report.type.toUpperCase();

    detailsStatus.className =
        "status " + report.type;


    document.getElementById("detailsName").textContent =
        report.name;

    document.getElementById("detailsCategory").textContent =
        report.category;

    document.getElementById("detailsLocation").textContent =
        report.location;

    document.getElementById("detailsDate").textContent =
        report.date;

    document.getElementById("detailsDescription").textContent =
        report.description;


    // Show modal immediately
    detailsModal.classList.add("show");


    // Find possible matches
    const matchesContainer =
        document.getElementById("possibleMatches");


    matchesContainer.innerHTML = `
        <p class="checking-match">
            Checking for possible matches...
        </p>
    `;


    try {

        const response = await fetch(
            `https://campusconnect-3-ih51.onrender.com/api/matches/${report._id}`
        );


        if (!response.ok) {

            throw new Error(
                "Failed to find possible matches"
            );

        }


        const data = await response.json();

        const matches = data.matches;


        if (matches.length === 0) {

            matchesContainer.innerHTML = `
                <div class="no-match">
                    <h3>No Possible Match Yet</h3>

                    <p>
                        We couldn't find a matching
                        report right now.
                    </p>

                    <p>
                        New matches may appear when
                        another student reports this item.
                    </p>
                </div>
            `;

            return;
        }


        matchesContainer.innerHTML = `
            <h3 class="match-heading">
                Possible Match Found
            </h3>
        `;


        matches.forEach(function (match) {

            const matchCard =
                document.createElement("div");

            matchCard.classList.add("match-card");


            matchCard.innerHTML = `
                <span class="status ${match.type}">
                    ${match.type.toUpperCase()}
                </span>

                <h4>${match.name}</h4>

                <p>
                    <strong>Category:</strong>
                    ${match.category}
                </p>

                <p>
                    <strong>Location:</strong>
                    ${match.location}
                </p>

                <p>
                    <strong>Date:</strong>
                    ${match.date}
                </p>

                <div class="match-score">
                    Match Confidence:
                    <strong>${match.matchScore}%</strong>
                </div>
            `;


            matchesContainer.appendChild(matchCard);

        });


    } catch (error) {

        console.error(
            "Error checking matches:",
            error
        );


        matchesContainer.innerHTML = `
            <p class="error-message">
                Unable to check for matches.
                Please try again.
            </p>
        `;

    }

}


function closeDetails() {

    detailsModal.classList.remove("show");

}


closeDetailsBtn.addEventListener(
    "click",
    closeDetails
);


closeDetailsButton.addEventListener(
    "click",
    closeDetails
);


detailsModal.addEventListener(
    "click",
    function (event) {

        if (event.target === detailsModal) {

            closeDetails();

        }

    }
);
// Display logged-in student

const studentName =
    localStorage.getItem("studentName");

const studentNameDisplay =
    document.getElementById(
        "studentNameDisplay"
    );


if (
    studentName &&
    studentNameDisplay
) {

    studentNameDisplay.textContent =
        studentName;

}
// Logout

const logoutButton =
    document.getElementById(
        "logoutButton"
    );


if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        function () {

            localStorage.removeItem(
                "studentName"
            );

            localStorage.removeItem(
                "studentId"
            );

            localStorage.removeItem(
                "studentEmail"
            );


            window.location.href =
                "login.html";

        }
    );

}
// =============================
// HERO REPORT BUTTONS
// =============================

const reportLostBtn =
    document.getElementById("reportLostBtn");

const reportFoundBtn =
    document.getElementById("reportFoundBtn");

const reportSection =
    document.getElementById("reportSection");

const itemType =
    document.getElementById("itemType");


if (reportLostBtn) {

    reportLostBtn.addEventListener(
        "click",
        function () {

            itemType.value = "lost";

            reportSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }
    );

}


if (reportFoundBtn) {

    reportFoundBtn.addEventListener(
        "click",
        function () {

            itemType.value = "found";

            reportSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }
    );

}