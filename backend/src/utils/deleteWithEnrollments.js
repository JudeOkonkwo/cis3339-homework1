const Enrollment = require('../models/Enrollment');

// Cascading delete for a student or a course. "link" is the Enrollment field that points
// at the record being deleted: "student" or "course".
async function deleteWithEnrollments(record, link) {
    const filter = { [link]: record._id };

    // Enrollments go first, so a failure part-way can never leave one pointing at nothing.
    const first = await Enrollment.deleteMany(filter);
    await record.deleteOne();
    // A second pass removes any enrollment that was created while the delete was running.
    const second = await Enrollment.deleteMany(filter);

    return first.deletedCount + second.deletedCount;
}

module.exports = deleteWithEnrollments;
