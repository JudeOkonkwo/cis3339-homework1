const mongoose = require('mongoose');

// 7-15 digits, optionally with spaces, dashes, dots, parentheses, or a leading +.
const PHONE_PATTERN = /^(?=(?:\D*\d){7,15}\D*$)\+?[\d\s().-]+$/;

const studentSchema = new mongoose.Schema(
    {
        studentId: {
            type: String,
            required: [true, 'Student ID is required.'],
            trim: true,
            match: [/^\d{1,20}$/, 'Student ID must contain only digits (20 at most).'],
            unique: true,
        },
        name: {
            type: String,
            required: [true, 'Name is required.'],
            trim: true,
            maxlength: [100, 'Name must be 100 characters or fewer.'],
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required.'],
            trim: true,
            maxlength: [30, 'Phone number must be 30 characters or fewer.'],
            match: [PHONE_PATTERN, 'Enter a valid phone number, such as 555-1234 or 555-123-4567.'],
        },
        zip: {
            type: String,
            required: [true, 'ZIP code is required.'],
            trim: true,
            match: [/^\d{5}(-\d{4})?$/, 'Enter a 5-digit ZIP code (or ZIP+4, such as 77004-1234).'],
        },
    },
    {
        timestamps: true,
        versionKey: false,
        toJSON: {
            // Only send the fields the frontend needs (no internal MongoDB values).
            transform: (document, { studentId, name, phone, zip }) => ({ studentId, name, phone, zip }),
        },
    }
);

module.exports = mongoose.model('Student', studentSchema);
