const mongoose = require('mongoose');

// An enrollment links one student document to one course document.
const enrollmentSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
            required: [true, 'Student is required.'],
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: [true, 'Course is required.'],
        },
    },
    { timestamps: true, versionKey: false }
);

// The database itself rejects enrolling the same student in the same course twice.
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
// Speeds up "list the students in this course".
enrollmentSchema.index({ course: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
