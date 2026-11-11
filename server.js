// app.post("/students", (req, res) => {

//     const newStudent = req.body;

//     const data = fs.readFileSync(filePath, "utf8");

//     const db = JSON.parse(data);

//     db.students.push(newStudent);

//     fs.writeFileSync(
//         filePath,
//         JSON.stringify(db, null, 2)
//     );

//     res.json({
//         message: "Student Added Successfully"
//     });

// });

