const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const HttpError = require('../utils/HttpError');
const { readTextFields } = require('../utils/request');

const router = express.Router();

// POST /api/enrollments  { studentId, courseId }
router.post('/', async (req, res) => {
    const { studentId, courseId } = readTextFields(req.body, ['studentId', 'courseId']);

    const missing = {};
    if (!studentId) missing.studentId = 'Select a student.';
    if (!courseId) missing.courseId = 'Select a course.';
    if (Object.keys(missing).length > 0) {
        throw new HttpError(400, Object.values(missing).join(' '), missing);
    }

    // An enrollment may only reference a student and a course that exist.
    const [student, course] = await Promise.all([
        Student.findOne({ studentId }),
        Course.findOne({ courseId: Course.normalizeCourseId(courseId) }),
    ]);
    if (!student) throw new HttpError(404, `No student with ID ${studentId} exists.`);
    if (!course) throw new HttpError(404, `No course with ID ${courseId} exists.`);

    let enrollment;
    try {
        enrollment = await Enrollment.create({ student: student._id, course: course._id });
    } catch (error) {
        if (error.code === 11000) {
            throw new HttpError(409, `${student.name} is already enrolled in ${course.name} (${course.courseId}).`);
        }
        throw error;
    }

    // Either record could have been deleted between the lookup and the insert.
    const [studentStillExists, courseStillExists] = await Promise.all([
        Student.exists({ _id: student._id }),
        Course.exists({ _id: course._id }),
    ]);
    if (!studentStillExists || !courseStillExists) {
        await enrollment.deleteOne();
        throw new HttpError(404, 'The student or course was deleted before the enrollment finished.');
    }

    res.status(201).json({
        message: `${student.name} was enrolled in ${course.name} (${course.courseId}).`,
        enrollment: { student, course },
    });
});

module.exports = router;
