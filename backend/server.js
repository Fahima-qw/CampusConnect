const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const client = new MongoClient(process.env.MONGODB_URI);

async function startServer() {
    try {

        // Connect to MongoDB
        await client.connect();

        console.log("MongoDB connected successfully!");

        // Select database and collection
        const database = client.db("campusconnect");

        const reportsCollection =
            database.collection("reports");

        const usersCollection =
            database.collection("users");

        // Home route
        app.get("/", function (req, res) {
            res.send("CampusConnect Backend is running!");
        });

        // API status
        app.get("/api/status", function (req, res) {
            res.json({
                message: "CampusConnect API is working!"
            });
        });

        // POST - Save a new report
        app.post("/api/reports", async function (req, res) {

            try {

                const report = req.body;

                console.log("Report received:", report);

                const result =
                    await reportsCollection.insertOne(report);

                res.json({
                    message: "Report saved successfully!",
                    reportId: result.insertedId
                });

            } catch (error) {

                console.error(
                    "Error receiving report:",
                    error
                );

                res.status(500).json({
                    message: "Failed to receive report"
                });

            }

        });

        // POST - Create a new student account

        app.post("/api/signup", async function (req, res) {

            try {

                const {
                    studentName,
                    studentId,
                    email,
                    password
                } = req.body;


                // Check required fields

                if (
                    !studentName ||
                    !studentId ||
                    !email ||
                    !password
                ) {

                    return res.status(400).json({
                        message: "All fields are required"
                    });

                }

                // POST - Student Login

                app.post("/api/login", async function (req, res) {

                    try {

                        const {
                            studentId,
                            password
                        } = req.body;


                        // Check required fields

                        if (!studentId || !password) {

                            return res.status(400).json({
                                message:
                                    "Student ID and password are required"
                            });

                        }


                        // Find student

                        const student =
                            await usersCollection.findOne({
                                studentId: studentId
                            });


                        if (!student) {

                            return res.status(401).json({
                                message:
                                    "Student ID or password is incorrect"
                            });

                        }


                        // Check password

                        const passwordMatch =
                            await bcrypt.compare(
                                password,
                                student.password
                            );


                        if (!passwordMatch) {

                            return res.status(401).json({
                                message:
                                    "Student ID or password is incorrect"
                            });

                        }


                        // Login successful

                        res.json({

                            message:
                                "Login successful!",

                            student: {

                                id:
                                    student._id,

                                studentName:
                                    student.studentName,

                                studentId:
                                    student.studentId,

                                email:
                                    student.email

                            }

                        });


                    } catch (error) {

                        console.error(
                            "Login error:",
                            error
                        );


                        res.status(500).json({

                            message:
                                "Failed to login"

                        });

                    }

                });


                // Check whether Student ID already exists

                const existingStudent =
                    await usersCollection.findOne({
                        studentId: studentId
                    });


                if (existingStudent) {

                    return res.status(409).json({
                        message:
                            "Student ID already exists"
                    });

                }


                // Check whether email already exists

                const existingEmail =
                    await usersCollection.findOne({
                        email: email
                    });


                if (existingEmail) {

                    return res.status(409).json({
                        message:
                            "Email is already registered"
                    });

                }


                // Hash password

                const hashedPassword =
                    await bcrypt.hash(password, 10);


                // Create student account

                const student = {

                    studentName: studentName,

                    studentId: studentId,

                    email: email,

                    password: hashedPassword

                };


                // Save student in MongoDB

                const result =
                    await usersCollection.insertOne(student);


                console.log(
                    "New student registered:",
                    studentId
                );


                res.status(201).json({

                    message:
                        "Account created successfully!",

                    userId:
                        result.insertedId

                });


            } catch (error) {

                console.error(
                    "Error creating account:",
                    error
                );

                res.status(500).json({

                    message:
                        "Failed to create account"

                });

            }

        });

        // GET - Retrieve all reports
        app.get("/api/reports", async function (req, res) {

            try {

                const reports =
                    await reportsCollection
                        .find({})
                        .sort({ _id: -1 })
                        .toArray();

                res.json(reports);

            } catch (error) {

                console.error(
                    "Error fetching reports:",
                    error
                );

                res.status(500).json({
                    message: "Failed to fetch reports"
                });

            }

        });


        // GET - Find possible matches for a report
        app.get(
            "/api/matches/:reportId",
            async function (req, res) {

                try {

                    const reportId =
                        req.params.reportId;


                    // Check whether ID is valid
                    if (!ObjectId.isValid(reportId)) {

                        return res.status(400).json({
                            message: "Invalid report ID"
                        });

                    }


                    // Find the original report
                    const currentReport =
                        await reportsCollection.findOne({
                            _id: new ObjectId(reportId)
                        });


                    if (!currentReport) {

                        return res.status(404).json({
                            message: "Report not found"
                        });

                    }


                    // Find reports with opposite type
                    const oppositeType =
                        currentReport.type === "lost"
                            ? "found"
                            : "lost";


                    const possibleReports =
                        await reportsCollection
                            .find({
                                type: oppositeType
                            })
                            .toArray();


                    // Calculate matching score
                    const matches =
                        possibleReports.map(function (report) {

                            let score = 0;


                            // Item name match
                            const currentName =
                                currentReport.name
                                    .toLowerCase()
                                    .trim();

                            const otherName =
                                report.name
                                    .toLowerCase()
                                    .trim();


                            if (
                                currentName === otherName
                            ) {

                                score += 50;

                            } else if (
                                currentName.includes(otherName) ||
                                otherName.includes(currentName)
                            ) {

                                score += 30;

                            }


                            // Category match
                            if (
                                currentReport.category &&
                                report.category &&
                                currentReport.category ===
                                report.category
                            ) {

                                score += 20;

                            }


                            // Location match
                            const currentLocation =
                                currentReport.location
                                    .toLowerCase()
                                    .trim();

                            const otherLocation =
                                report.location
                                    .toLowerCase()
                                    .trim();


                            if (
                                currentLocation ===
                                otherLocation
                            ) {

                                score += 30;

                            } else if (
                                currentLocation.includes(
                                    otherLocation
                                ) ||
                                otherLocation.includes(
                                    currentLocation
                                )
                            ) {

                                score += 15;

                            }


                            return {
                                ...report,
                                matchScore: score
                            };

                        });


                    // Only show meaningful matches
                    const filteredMatches =
                        matches
                            .filter(function (match) {
                                return match.matchScore >= 30;
                            })
                            .sort(function (a, b) {
                                return b.matchScore -
                                    a.matchScore;
                            });


                    res.json({
                        report: currentReport,
                        matches: filteredMatches
                    });


                } catch (error) {

                    console.error(
                        "Error finding matches:",
                        error
                    );

                    res.status(500).json({
                        message: "Failed to find matches"
                    });

                }

            }
        );


        // Start server
        app.listen(PORT, function () {

            console.log(
                `Server running at http://localhost:${PORT}`
            );

        });


    } catch (error) {

        console.error(
            "MongoDB connection failed:",
            error
        );

    }
}

startServer();