const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const HttpError = require('../utils/HttpError');
const deleteWithEnrollments = require('../utils/deleteWithEnrollments');
const { readTextFields, NUMERIC_ORDER } = require('../utils/request');

const router = express.Router();

async function findCourseOr404(courseId) {
    const course = await Course.findOne({ courseId: Course.normalizeCourseId(courseId) });
    if (!course) {
        throw new HttpError(404, 'Course not found. It may have already been deleted.');
    }
    return course;
}

// GET /api/courses
router.get('/', async (req, res) => {
    const courses = await Course.find().collation(NUMERIC_ORDER).sort({ courseId: 1 });
    res.json(courses);
});

// POST /api/courses
router.post('/', async (req, res) => {
    const data = readTextFields(req.body, ['courseId', 'name']);

    try {
        const course = await Course.create(data);
        res.status(201).json({ message: `Course ${course.courseId} was added.`, course });
    } catch (error) {
        if (error.code === 11000) {
            const message = `A course with ID ${Course.normalizeCourseId(data.courseId)} already exists.`;
            throw new HttpError(409, message, { courseId: message });
        }
        throw error;
    }
});

// DELETE /api/courses/:courseId  (also removes the course's enrollments)
router.delete('/:courseId', async (req, res) => {
    const course = await findCourseOr404(req.params.courseId);
    const removedEnrollments = await deleteWithEnrollments(course, 'course');
    res.json({ message: `Course ${course.courseId} was deleted.`, course, removedEnrollments });
});

// GET /api/courses/:courseId/students  -> the course roster
router.get('/:courseId/students', async (req, res) => {
    const course = await findCourseOr404(req.params.courseId);
    const enrollments = await Enrollment.find({ course: course._id }).populate('student');

    const students = enrollments
        .map((enrollment) => enrollment.student)
        .filter(Boolean)
        .sort((a, b) => a.studentId.localeCompare(b.studentId, 'en', { numeric: true }));

    res.json({ course, students });
});

module.exports = router;
