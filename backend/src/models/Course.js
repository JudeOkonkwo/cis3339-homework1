const mongoose = require('mongoose');

// Store course IDs one consistent way so "cis  3339" and "CIS 3339" count as the same course.
function normalizeCourseId(value) {
    return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').toUpperCase() : value;
}

const courseSchema = new mongoose.Schema(
    {
        courseId: {
            type: String,
            required: [true, 'Course ID is required.'],
            set: normalizeCourseId,
            match: [
                /^[A-Z0-9][A-Z0-9 ._-]{0,19}$/,
                'Course ID must start with a letter or number and use up to 20 letters, numbers, spaces, dots, dashes, or underscores.',
            ],
            unique: true,
        },
        name: {
            type: String,
            required: [true, 'Course name is required.'],
            trim: true,
            maxlength: [150, 'Course name must be 150 characters or fewer.'],
        },
    },
    {
        timestamps: true,
        versionKey: false,
        toJSON: {
            transform: (document, { courseId, name }) => ({ courseId, name }),
        },
    }
);

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;
module.exports.normalizeCourseId = normalizeCourseId;
