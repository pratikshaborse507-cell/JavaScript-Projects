
// ==========================================================
// 1. SELECT HTML ELEMENTS
// ==========================================================

// Select Student Form and its input fields
const studentForm = document.querySelector("#studentForm");
const studentId = document.querySelector("#studentId");
const studentName = document.querySelector("#studentName");
const studentAge = document.querySelector("#studentAge");
const gender = document.querySelector("#gender");
const city = document.querySelector("#city");
const course = document.querySelector("#course");
const marks = document.querySelector("#marks");
const attendance = document.querySelector("#attendance");
const feeStatus = document.querySelector("#feeStatus");
const placement = document.querySelector("#placement");

// Select Student Table Body
const studentTableBody = document.querySelector("#studentTableBody");

// Select Search Input Fields
const searchName = document.querySelector("#searchName");
const searchId = document.querySelector("#searchId");

// Select Edit Modal Buttons and Elements
const editStudentModal = document.querySelector("#editStudentModal");
const updateBtn = document.querySelector("#updateBtn");
const closeBtn = document.querySelector("#closeBtn");

// Select Filter Dropdowns
const filterCity = document.querySelector("#filterCity");
const filterCourse = document.querySelector("#filterCourse");
const filterPlacement = document.querySelector("#filterPlacement");
const filterFeestatus = document.querySelector("#filterFeestatus");

// Select Sorting Dropdown
const sortStatus = document.querySelector("#sortStatus");

// Select Dashboard Elements
const totalstudent = document.getElementById("totalstudent");
const totalplaced = document.getElementById("totalplaced");
const Feepanding = document.getElementById("Feepanding");
const Averagemarks = document.getElementById("Averagemarks");
const toppername = document.getElementById("toppername");

// ==========================================================
// 2. API CONFIGURATION
// ==========================================================

// API URL used to communicate with JSON Server
const API_URL = "http://localhost:3001/students";

// Store the ID of the student currently being edited
// null means that we are adding a new student
let editId = null;

// ==========================================================
// 3. UPDATE DASHBOARD FUNCTION
// ==========================================================

function updateDashboard(students) {

    // Display the total number of students
    totalstudent.textContent = students.length;

    // Filter students whose placement status is "Placed"
    const placedStudents = students.filter(student =>
        student.placement === "Placed"
    );

    // Display the total placed students
    totalplaced.textContent = placedStudents.length;

    // Filter students whose fee status is "Pending"
    const pendingFees = students.filter(student =>
        student.feesPaid === "Pending"
    );

    // Display the total pending fee students
    Feepanding.textContent = pendingFees.length;

    // Calculate the total marks of all students
    let totalMarks = 0;

    students.forEach(student => {
        totalMarks += Number(student.marks);
    });

    // Calculate average marks
    // Check whether students are available to avoid division by zero
    const average =
        students.length > 0
            ? (totalMarks / students.length).toFixed(2)
            : 0;

    // Display average marks on the dashboard
    Averagemarks.textContent = average;

    // Find and display the student with the highest marks
    if (students.length > 0) {

        const topper = students.reduce((max, student) =>
            student.marks > max.marks ? student : max
        );

        toppername.textContent = topper.name;

    } else {

        // Display "-" when no student is available
        toppername.textContent = "-";
    }
}

// ==========================================================
// 4. ADD AND UPDATE STUDENT FORM
// ==========================================================

// Handle form submission
studentForm.addEventListener("submit", async (e) => {

    // Prevent the page from refreshing after form submission
    e.preventDefault();

    // Create a student object using form input values
    const student = {
        id: Number(studentId.value),
        name: studentName.value,
        age: Number(studentAge.value),
        gender: gender.value,
        city: city.value,
        course: course.value,
        marks: Number(marks.value),
        attendance: Number(attendance.value),
        feesPaid: feeStatus.value,
        placement: placement.value
    };

    // Check whether we are adding a new student or editing an existing student
    if (editId === null) {

        // Send POST request to add a new student
        await fetch(API_URL, {
            method: "POST",

            // Specify that the data format is JSON
            headers: {
                "Content-Type": "application/json"
            },

            // Convert the student object into JSON string
            body: JSON.stringify(student)
        });

    } else {

        // Send PUT request to update an existing student
        await fetch(`${API_URL}/${editId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },

            // Send updated student data to the server
            body: JSON.stringify(student)
        });

        // Reset editId after updating the student
        editId = null;
    }

    // Close the Add Student popup
    popupOverlay.style.display = "none";

    // Clear all form input fields
    studentForm.reset();

    // Refresh the student table and dashboard
    displayStudent();
});

// ==========================================================
// 5. PAGINATION VARIABLES
// ==========================================================

// Store the current page number
let currentPage = 1;

// Display only 10 students on each page
const studentsPerPage = 10;

// ==========================================================
// 6. DISPLAY STUDENTS FUNCTION
// ==========================================================

// Fetch, search, filter, sort and display student records
async function displayStudent(searchText = "", searchStudentId = "") {

    try {

        // Fetch all student records from JSON Server
        const response = await fetch(API_URL);

        // Convert the API response into JavaScript data
        const students = await response.json();

        // Update dashboard information
        updateDashboard(students);

        // Store all students before applying search and filters
        let filteredStudents = students;

        // --------------------------------------------------
        // SEARCH BY STUDENT NAME
        // --------------------------------------------------

        if (searchText !== "") {

            // Find students whose names contain the search text
            filteredStudents = filteredStudents.filter(student =>
                student.name.toLowerCase().includes(searchText.toLowerCase())
            );
        }

        // --------------------------------------------------
        // SEARCH BY STUDENT ID
        // --------------------------------------------------

        if (searchStudentId !== "") {

            // Convert student ID into string and search by entered ID
            filteredStudents = filteredStudents.filter(student =>
                student.id.toString().includes(searchStudentId)
            );
        }

        // --------------------------------------------------
        // FILTER STUDENTS BY CITY
        // --------------------------------------------------

        if (filterCity.value !== "") {

            // Display students matching the selected city
            filteredStudents = filteredStudents.filter(student =>
                student.city.toLowerCase().includes(filterCity.value.toLowerCase())
            );
        }

        // --------------------------------------------------
        // FILTER STUDENTS BY COURSE
        // --------------------------------------------------

        if (filterCourse.value !== "") {

            // Display students matching the selected course
            filteredStudents = filteredStudents.filter(student =>
                student.course.toLowerCase().includes(filterCourse.value.toLowerCase())
            );
        }

        // --------------------------------------------------
        // FILTER STUDENTS BY PLACEMENT STATUS
        // --------------------------------------------------

        if (filterPlacement.value.trim() !== "") {

            filteredStudents = filteredStudents.filter(student =>

                // Compare placement status without case sensitivity
                String(student.placement)
                    .toLowerCase()
                    .includes(filterPlacement.value.trim().toLowerCase())
            );
        }

        // --------------------------------------------------
        // FILTER STUDENTS BY FEE STATUS
        // --------------------------------------------------

        if (filterFeestatus.value.trim() !== "") {

            filteredStudents = filteredStudents.filter(student =>

                // Compare fee status without case sensitivity
                String(student.feesPaid)
                    .toLowerCase()
                    .includes(filterFeestatus.value.trim().toLowerCase())
            );
        }

        // ==================================================
        // 7. SORT STUDENT RECORDS
        // ==================================================

        // Sort student names in ascending order (A-Z)
        if (sortStatus.value === "Name (A–Z)") {

            filteredStudents.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
        }

        // Sort student names in descending order (Z-A)
        else if (sortStatus.value === "Name (Z–A)") {

            filteredStudents.sort((a, b) =>
                b.name.localeCompare(a.name)
            );
        }

        // Sort marks from highest to lowest
        else if (sortStatus.value === "Marks (High → Low)") {

            filteredStudents.sort((a, b) =>
                b.marks - a.marks
            );
        }

        // Sort marks from lowest to highest
        else if (sortStatus.value === "Marks (Low → High)") {

            filteredStudents.sort((a, b) =>
                a.marks - b.marks
            );
        }

        // Sort attendance from highest to lowest
        else if (sortStatus.value === "Attendance (High → Low)") {

            filteredStudents.sort((a, b) =>
                b.attendance - a.attendance
            );
        }

        // Sort attendance from lowest to highest
        else if (sortStatus.value === "Attendance (Low → High)") {

            filteredStudents.sort((a, b) =>
                a.attendance - b.attendance
            );
        }

        // ==================================================
        // 8. PAGINATION LOGIC
        // ==================================================

        // Calculate the total number of pages
        const totalPages = Math.ceil(
            filteredStudents.length / studentsPerPage
        );

        // If the current page exceeds the total pages,
        // move to the last available page
        if (currentPage > totalPages && totalPages > 0) {
            currentPage = totalPages;
        }

        // Calculate the starting index of the current page
        const startIndex =
            (currentPage - 1) * studentsPerPage;

        // Calculate the ending index of the current page
        const endIndex =
            startIndex + studentsPerPage;

        // Get only the students required for the current page
        const studentsToShow =
            filteredStudents.slice(startIndex, endIndex);

        // Clear the previous table records
        studentTableBody.innerHTML = "";

        // Display students in the HTML table
        studentsToShow.forEach((student) => {

            // Create a table row for each student
            studentTableBody.innerHTML += `
                <tr>
                    <td>${student.id}</td>
                    <td>${student.name}</td>
                    <td>${student.age}</td>
                    <td>${student.gender}</td>
                    <td>${student.city}</td>
                    <td>${student.course}</td>
                    <td>${student.marks}</td>
                    <td>${student.attendance}</td>
                    <td>${student.feesPaid}</td>
                    <td>${student.placement}</td>
                    <td>
                        <button class="editbtn" onclick="editStudent(${student.id})">Edit</button>
                        <button class="deletbtn" onclick="deleteStudent(${student.id})">Delete</button>
                    </td>
                </tr>
            `;

            // console.log(students);
        });

        // ==================================================
        // 9. DISPLAY CURRENT PAGE NUMBER
        // ==================================================

        // Show the current page number
        document.getElementById("pageNumber").textContent =
            ` ${currentPage} `;

        // ==================================================
        // 10. DISABLE NEXT BUTTON
        // ==================================================

        // Disable Next button when the last page is reached
        // or when there are no students
        document.getElementById("nextBtn").disabled =
            currentPage === totalPages || totalPages === 0;

    }

    catch (error) {

        // Display API or other errors in the console
        console.log(error);
    }
}

// ==========================================================
// 11. INITIAL STUDENT DISPLAY
// ==========================================================

// Load student records when the page starts
displayStudent();

// ==========================================================
// 12. NEXT AND PREVIOUS PAGE BUTTONS
// ==========================================================

// Handle Next button click
document.getElementById("nextBtn").addEventListener("click", function () {

    // Move to the next page
    currentPage++;

    // Refresh the table with the next page records
    displayStudent();
});

// Handle Previous button click
document.getElementById("prevBtn").addEventListener("click", function () {

    // Check that the current page is greater than 1
    if (currentPage > 1) {

        // Move to the previous page
        currentPage--;

        // Refresh the table with the previous page records
        displayStudent();
    }
});

// ==========================================================
// 13. SEARCH EVENT LISTENERS
// ==========================================================

// Search students whenever the name input changes
searchName.addEventListener("input", () => {

    // Pass both search values to the display function
    displayStudent(searchName.value, searchId.value);
});

// Search students whenever the ID input changes
searchId.addEventListener("input", () => {

    displayStudent(searchName.value, searchId.value);
});

// ==========================================================
// 14. FILTER EVENT LISTENERS
// ==========================================================

// Apply city filter when the city input changes
filterCity.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

// Apply course filter when the course input changes
filterCourse.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

// Apply placement filter when the placement input changes
filterPlacement.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

// Apply fee status filter when the fee input changes
filterFeestatus.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

// ==========================================================
// 15. SORT EVENT LISTENER
// ==========================================================

// Apply sorting whenever the sorting dropdown changes
sortStatus.addEventListener("change", () => {
    displayStudent(searchName.value, searchId.value);
});

// ==========================================================
// 16. DELETE STUDENT FUNCTION
// ==========================================================

async function deleteStudent(id) {

    // Ask the user for confirmation before deleting
    const confirmDelete = confirm("Are you sure?");

    // Stop the function if the user cancels
    if (!confirmDelete) return;

    // Send DELETE request to remove the selected student
    await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    // Refresh the student table after deletion
    displayStudent();
}

// ==========================================================
// 17. EDIT STUDENT FUNCTION
// ==========================================================

async function editStudent(id) {

    // Store the selected student's ID for updating
    editId = id;

    // Fetch the selected student's details from the server
    const response = await fetch(`${API_URL}/${id}`);

    // Convert the response into JavaScript object
    const student = await response.json();

    // Open the Edit Student popup
    document.getElementById("editStudentModal").style.display = "block";

    // Fill the edit form with the existing student details
    document.getElementById("editStudentId").value = student.id;
    document.getElementById("editStudentName").value = student.name;
    document.getElementById("editStudentAge").value = student.age;
    document.getElementById("editGender").value = student.gender;
    document.getElementById("editCity").value = student.city;
    document.getElementById("editCourse").value = student.course;
    document.getElementById("editMarks").value = student.marks;
    document.getElementById("editAttendance").value = student.attendance;
    document.getElementById("editFeeStatus").value = student.feesPaid;
    document.getElementById("editPlacement").value = student.placement;
}

// ==========================================================
// 18. UPDATE STUDENT FUNCTION
// ==========================================================

async function updateStudent() {

    // Create an object containing the updated student details
    const updatedStudent = {
        id: Number(document.getElementById("editStudentId").value),
        name: document.getElementById("editStudentName").value,
        age: Number(document.getElementById("editStudentAge").value),
        gender: document.getElementById("editGender").value,
        city: document.getElementById("editCity").value,
        course: document.getElementById("editCourse").value,
        marks: Number(document.getElementById("editMarks").value),
        attendance: Number(document.getElementById("editAttendance").value),
        feesPaid: document.getElementById("editFeeStatus").value,
        placement: document.getElementById("editPlacement").value
    };

    // Send PUT request to update the selected student
    await fetch(`${API_URL}/${editId}`, {
        method: "PUT",

        // Specify JSON data format
        headers: {
            "Content-Type": "application/json"
        },

        // Convert updated student object into JSON string
        body: JSON.stringify(updatedStudent)
    });

    // Close the Edit Student popup
    document.getElementById("editStudentModal").style.display = "none";

    // Refresh the student table with updated information
    displayStudent();
}

// Handle Update button click
document.getElementById("updateBtn").addEventListener("click", updateStudent);

// Handle Close button click
document.getElementById("closeBtn").addEventListener("click", () => {

    // Close the Edit Student popup
    document.getElementById("editStudentModal").style.display = "none";
});

// ==========================================================
// 19. ADD STUDENT POPUP
// ==========================================================

// Select Add Student button, popup overlay and Cancel button
const addStudentBtn = document.querySelector("#addStudentBtn");
const popupOverlay = document.querySelector("#popupOverlay");
const cancelBtn = document.querySelector("#cancelBtn");

// Open the Add Student popup
addStudentBtn.addEventListener("click", () => {
    popupOverlay.style.display = "flex";
});

// Close the Add Student popup when Cancel is clicked
cancelBtn.addEventListener("click", () => {
    popupOverlay.style.display = "none";
});

// ==========================================================
// 20. SIDEBAR TOGGLE BUTTON
// ==========================================================

// Select the sidebar menu button and sidebar element
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

// Toggle the sidebar active class when the menu button is clicked
menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("active");
});
