const express = require('express');
const Student = require('../models/Student');
const HttpError = require('../utils/HttpError');
const deleteWithEnrollments = require('../utils/deleteWithEnrollments');
const { readTextFields, escapeRegex, NUMERIC_ORDER } = require('../utils/request');

const router = express.Router();

// GET /api/students            -> every student
// GET /api/students?name=john  -> students whose name contains "john" (not case-sensitive)
router.get('/', async (req, res) => {
    const { name = '' } = req.query;
    if (typeof name !== 'string') {
        throw new HttpError(400, 'Search for one name at a time.');
    }

    const filter = name.trim() ? { name: { $regex: escapeRegex(name.trim()), $options: 'i' } } : {};
    const students = await Student.find(filter).collation(NUMERIC_ORDER).sort({ studentId: 1 });
    res.json(students);
});

// POST /api/students
router.post('/', async (req, res) => {
    const data = readTextFields(req.body, ['studentId', 'name', 'phone', 'zip']);

    try {
        const student = await Student.create(data);
        res.status(201).json({ message: `Student ${student.name} was added.`, student });
    } catch (error) {
        if (error.code === 11000) {
            const message = `A student with ID ${data.studentId} already exists.`;
            throw new HttpError(409, message, { studentId: message });
        }
        throw error;
    }
});

// DELETE /api/students/:studentId  (also removes the student's enrollments)
router.delete('/:studentId', async (req, res) => {
    const student = await Student.findOne({ studentId: req.params.studentId });
    if (!student) {
        throw new HttpError(404, 'Student not found. They may have already been deleted.');
    }

    const removedEnrollments = await deleteWithEnrollments(student, 'student');
    res.json({ message: `Student ${student.name} was deleted.`, student, removedEnrollments });
});

module.exports = router;
