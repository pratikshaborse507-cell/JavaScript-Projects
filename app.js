
// Form Selector

const studentForm = document.querySelector("#studentForm");
const studentId = document.querySelector("#studentId");
const studentName = document.querySelector("#studentName");
const studentAge = document.querySelector("#studentAge");
const gender = document.querySelector("#gender");
const city = document.querySelector("#city");
const course = document.querySelector("#course")
const marks = document.querySelector("#marks");
const attendance = document.querySelector("#attendance");

const feeStatus = document.querySelector("#feeStatus");
const placement = document.querySelector("#placement");

const studentTableBody = document.querySelector("#studentTableBody");// Table select

const searchName = document.querySelector("#searchName");
const searchId = document.querySelector("#searchId");

const editStudentModal = document.querySelector("#editStudentModal")
const updateBtn = document.querySelector("#updateBtn")
const closeBtn = document.querySelector("#closeBtn")


const filterCity = document.querySelector("#filterCity");
const filterCourse = document.querySelector("#filterCourse");
const filterPlacement = document.querySelector("#filterPlacement");
const filterFeestatus = document.querySelector("#filterFeestatus");

const sortStatus = document.querySelector("#sortStatus");

// Dashboard select javaScript
const totalstudent = document.getElementById("totalstudent");
const totalplaced = document.getElementById("totalplaced");
const Feepanding = document.getElementById("Feepanding");
const Averagemarks = document.getElementById("Averagemarks");
const toppername = document.getElementById("toppername");


const API_URL = "http://localhost:3001/students";

let editId = null;



// dashboard function
function updateDashboard(students) {

    // Total Students
    totalstudent.textContent = students.length;

    // Total Placed Students
    const placedStudents = students.filter(student =>
        student.placement === "Placed"
    );
    totalplaced.textContent = placedStudents.length;

    // Fee Pending Students
    const pendingFees = students.filter(student =>
        student.feesPaid === "Pending"
    );
    Feepanding.textContent = pendingFees.length;

    // Average Marks
    let totalMarks = 0;

    students.forEach(student => {
        totalMarks += Number(student.marks);
    });

    const average =
        students.length > 0
            ? (totalMarks / students.length).toFixed(2)
            : 0;

    Averagemarks.textContent = average;

    // Topper Name
    if (students.length > 0) {

        const topper = students.reduce((max, student) =>
            student.marks > max.marks ? student : max
        );

        toppername.textContent = topper.name;

    } else {

        toppername.textContent = "-";

    }
}

studentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const student = {  //student object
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
    if (editId === null) {

        await fetch(API_URL, { //server la request 
            method: "POST",  //new student add 
            headers: {
                "Content-Type": "application/json"//josn data send
            },
            body: JSON.stringify(student)
        });



    } else {

        await fetch(`${API_URL}/${editId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        editId = null;
    }
    popupOverlay.style.display = "none";
    studentForm.reset();
    displayStudent();
});





// Form Table madhe Add karne

let currentPage = 1;
const studentsPerPage = 10;

async function displayStudent(searchText = "", searchStudentId = "") {
    try {
        const response = await fetch(API_URL);
        const students = await response.json();
        updateDashboard(students);
        let filteredStudents = students;

        // Search By Name
        if (searchText !== "") {
            filteredStudents = filteredStudents.filter(student =>
                student.name.toLowerCase().includes(searchText.toLowerCase())
            );
        }

        // Search By ID
        if (searchStudentId !== "") {
            filteredStudents = filteredStudents.filter(student =>
                student.id.toString().includes(searchStudentId)
            );
        }

        // Filter By City
        if (filterCity.value !== "") {
            filteredStudents = filteredStudents.filter(student =>
                student.city.toLowerCase().includes(filterCity.value.toLowerCase())
            );
        }

        // // Filter By Course
        if (filterCourse.value !== "") {
            filteredStudents = filteredStudents.filter(student =>
                student.course.toLowerCase().includes(filterCourse.value.toLowerCase())
            );
        }

        // Placement
        // // Filter By Placement
        if (filterPlacement.value.trim() !== "") {

            filteredStudents = filteredStudents.filter(student =>

                String(student.placement)
                    .toLowerCase()
                    .includes(filterPlacement.value.trim().toLowerCase())

            );

        }


        // // Fee Status
        if (filterFeestatus.value.trim() !== "") {

            filteredStudents = filteredStudents.filter(student =>

                String(student.feesPaid)
                    .toLowerCase()
                    .includes(filterFeestatus.value.trim().toLowerCase())

            );

        }
        //Sort
        if (sortStatus.value === "Name (A–Z)") {
            filteredStudents.sort((a, b) => a.name.localeCompare(b.name));
        }
        else if (sortStatus.value === "Name (Z–A)") {
            filteredStudents.sort((a, b) => b.name.localeCompare(a.name));
        }
        else if (sortStatus.value === "Marks (High → Low)") {
            filteredStudents.sort((a, b) => b.marks - a.marks);
        }
        else if (sortStatus.value === "Marks (Low → High)") {
            filteredStudents.sort((a, b) => a.marks - b.marks);
        }
        else if (sortStatus.value === "Attendance (High → Low)") {
            filteredStudents.sort((a, b) => b.attendance - a.attendance);
        }
        else if (sortStatus.value === "Attendance (Low → High)") {
            filteredStudents.sort((a, b) => a.attendance - b.attendance);
        }


        // =========================
        // PAGINATION
        // =========================

        const totalPages = Math.ceil(
            filteredStudents.length / studentsPerPage
        );


        // जर current page जास्त झाला तर शेवटच्या page वर जा
        if (currentPage > totalPages && totalPages > 0) {
            currentPage = totalPages;
        }


        const startIndex =
            (currentPage - 1) * studentsPerPage;

        const endIndex =
            startIndex + studentsPerPage;

        const studentsToShow =
            filteredStudents.slice(startIndex, endIndex);

        studentTableBody.innerHTML = "";
        studentsToShow.forEach((student) => {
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

        // =========================
        // PAGE NUMBER
        // =========================

        document.getElementById("pageNumber").textContent =
            ` ${currentPage} `;


        // =========================
        // BUTTON DISABLE
        // =========================

        // document.getElementById("prevBtn").disabled =
        //     currentPage === 1;


        document.getElementById("nextBtn").disabled =
            currentPage === totalPages || totalPages === 0;
    }
    catch (error) {
        console.log(error);
    }

}

displayStudent();

//next and previous button for pagination
document.getElementById("nextBtn").addEventListener("click", function () {

    currentPage++;

    displayStudent();

});
document.getElementById("prevBtn").addEventListener("click", function () {

    if (currentPage > 1) {

        currentPage--;

        displayStudent();

    } 

});

searchName.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

searchId.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

filterCity.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

filterCourse.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

filterPlacement.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

filterFeestatus.addEventListener("input", () => {
    displayStudent(searchName.value, searchId.value);
});

sortStatus.addEventListener("change", () => {
    displayStudent(searchName.value, searchId.value);
});


// Delete function Student
async function deleteStudent(id) {

    const confirmDelete = confirm("Are you sure?");

    if (!confirmDelete) return;

    await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    displayStudent();

}


// Edit function student
async function editStudent(id) {

    editId = id;

    const response = await fetch(`${API_URL}/${id}`);
    const student = await response.json();

    document.getElementById("editStudentModal").style.display = "block";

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

async function updateStudent() {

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

    await fetch(`${API_URL}/${editId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedStudent)
    });

    document.getElementById("editStudentModal").style.display = "none";

    displayStudent();
}
document.getElementById("updateBtn").addEventListener("click", updateStudent);
document.getElementById("closeBtn").addEventListener("click", () => {

    document.getElementById("editStudentModal").style.display = "none";

});





const addStudentBtn = document.querySelector("#addStudentBtn");
const popupOverlay = document.querySelector("#popupOverlay");
const cancelBtn = document.querySelector("#cancelBtn");

addStudentBtn.addEventListener("click", () => {
    popupOverlay.style.display = "flex";
});

cancelBtn.addEventListener("click", () => {
    popupOverlay.style.display = "none";
});




// Toggle button for sidebar
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("active");
});