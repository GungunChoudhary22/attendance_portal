   // Import Firebase SDK
   import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
   import { getDatabase, ref, set, update, get } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-database.js";

   // Your web app's Firebase configuration
   const firebaseConfig = {
    apiKey: "AIzaSyDBntYyfxhyVQsanQzmn-NHqf_i0XbwjsM",
    authDomain: "att-sec-c.firebaseapp.com",
    databaseURL: "https://att-sec-c-default-rtdb.firebaseio.com",
    projectId: "att-sec-c",
    storageBucket: "att-sec-c.firebasestorage.app",
    messagingSenderId: "237849174337",
    appId: "1:237849174337:web:2f652fb73ed85c5da901c0",
    measurementId: "G-T8BYKQ6HFL"
  };

   // Initialize Firebase
   const app = initializeApp(firebaseConfig);
   const db = getDatabase(app);

   // Helper functions
   function showModal(message) {
       document.getElementById("modalMessage").textContent = message;
       document.getElementById("modal").classList.add("active");
       document.getElementById("overlay").classList.add("active");
   }

   function closeModal() {
       document.getElementById("modal").classList.remove("active");
       document.getElementById("overlay").classList.remove("active");
   }

   function getCurrentDate() {
       let today = new Date();
       let dd = String(today.getDate()).padStart(2, '0');
       let mm = String(today.getMonth() + 1).padStart(2, '0');
       let yyyy = today.getFullYear();
       return yyyy + '-' + mm + '-' + dd;
   }

   // Add student attendance record
   function addRecord() {
       let studentName = document.getElementById("studentName").value;
       let regNo = document.getElementById("regNo").value;
       let subject = document.getElementById("subject").value;
       let group = document.getElementById("group").value;

       let attendanceDate = getCurrentDate();

       if (studentName === "" || regNo === "" || subject === "" || group === "") {
           alert("Please fill in all fields.");
           return;
       }

       let attendanceRef = ref(db, 'attendance/' + attendanceDate + '/' + subject);
       update(attendanceRef, {
           [group + '_' + regNo]: {
               studentName: studentName,
               regNo: regNo,
               date: attendanceDate,
               group: group
           }
       }).then(() => {
           alert("Attendance added successfully!");
           document.getElementById("studentName").value = "";
           document.getElementById("regNo").value = "";
           document.getElementById("subject").value = "";
           document.getElementById("group").value = "";
       }).catch((error) => {
           console.error("Error adding attendance: ", error);
       });
   }

   // Add event listener for adding attendance
   document.getElementById("addAttendanceBtn").addEventListener("click", addRecord);


   const userRoles = {
        "9596949075": "IOT",//IOT
        "9649486589": "CC",//CC
        "9325414668": "ISS",//ISS 
       "6367354900": "CR", // Add actual CR mobile numbers //diya
       "7014863700": "CR", //raghav
       "9468860168": "CR"// GUNG
   };

   // Authenticate and download attendance (CSV)
   function authenticateAndDownloadCSV() {
       let enteredMobile = document.getElementById("teacherMobile").value;
       let currentDate = getCurrentDate();

       if (userRoles.hasOwnProperty(enteredMobile)) {
           let role = userRoles[enteredMobile];
           let subject = (role === "teacher") ? getSubjectByMobile(enteredMobile) : document.getElementById("crSubject").value;

           if (role === "teacher" || (role === "CR" && subject)) {
               let attendanceRef = ref(db, 'attendance/' + currentDate + '/' + subject);
               get(attendanceRef).then((snapshot) => {
                   if (snapshot.exists()) {
                       downloadCSV(subject, snapshot.val(), currentDate);
                   } else {
                       alert("No attendance records found for the subject: " + subject);
                   }
               }).catch((error) => {
                   console.error("Error getting attendance data: ", error);
               });
           } else {
               alert("CRs must select a subject.");
           }
       } else {
           alert("Unauthorized access! Only teachers or CRs can download the attendance sheet.");
       }
   }

   // Add event listener for downloading CSV attendance
   document.getElementById("downloadBtn").addEventListener("click", authenticateAndDownloadCSV);

   // Function to get subject by teacher's mobile
   function getSubjectByMobile(mobile) {
       const teacherSubjectMap = {
           "9596949075": "IOT",//IOT
           "9649486589": "CC",//CC
           "9325414668": "ISS",//ISS 
           // "8219076196": "CG",
           // "7733833128": "AI"
       };
       return teacherSubjectMap[mobile];
   }

   // Download attendance CSV file
   function downloadCSV(subject, data, date) {
       let csvContent = "data:text/csv;charset=utf-8,";
       csvContent += "Date,Group,Student Name,Registration No.\r\n";

       Object.values(data).forEach(record => {
           csvContent += `${record.date},${record.group},${record.studentName},${record.regNo}\r\n`;
       });

       const encodedUri = encodeURI(csvContent);
       const link = document.createElement("a");
       link.setAttribute("href", encodedUri);
       link.setAttribute("download", `attendance_${subject}_${date}.csv`);
       document.body.appendChild(link); // Required for Firefox
       link.click();
       document.body.removeChild(link);
   }

   // Download All Attendance Data Button Event Listener
   document.getElementById("downloadMainFileBtn").addEventListener("click", function () {
       // Add your logic to download all attendance data in Excel
       alert("Download All Attendance Data (Excel) functionality not yet implemented.");
   });

   // CR Direct Download Button Event Listener
   document.getElementById("crDownloadBtn").addEventListener("click", function () {
       let enteredMobile = document.getElementById("teacherMobile").value;
       let currentDate = getCurrentDate();

       if (userRoles[enteredMobile] === "CR") {
           let subject = document.getElementById("crSubject").value;

           if (subject) {
               let attendanceRef = ref(db, 'attendance/' + currentDate + '/' + subject);
               get(attendanceRef).then((snapshot) => {
                   if (snapshot.exists()) {
                       downloadCSV(subject, snapshot.val(), currentDate);
                   } else {
                       alert("No attendance records found for the subject: " + subject);
                   }
               }).catch((error) => {
                   console.error("Error getting attendance data: ", error);
               });
           } else {
               alert("Please select a subject.");
           }
       } else {
           alert("Unauthorized access! Only CRs can download the attendance sheet.");
       }
   });