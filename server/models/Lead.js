const mongoose = require('mongoose');

const LEAD_STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];

const leadSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, 'Full name is required'],
            trim: true,
            maxlength: 140
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            trim: true,
            maxlength: 40
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: '',
            maxlength: 160
        },
        destination: {
            type: String,
            trim: true,
            default: 'General Enquiry',
            maxlength: 160
        },
        university: {
            type: String,
            trim: true,
            default: '',
            maxlength: 200
        },
        course: {
            type: String,
            trim: true,
            default: '',
            maxlength: 200
        },
        message: {
            type: String,
            trim: true,
            default: '',
            maxlength: 1500
        },
        sourcePage: {
            type: String,
            required: [true, 'Source page is required'],
            trim: true,
            maxlength: 240
        },
        sourceUrl: {
            type: String,
            trim: true,
            default: '',
            maxlength: 500
        },
        formType: {
            type: String,
            trim: true,
            default: 'Counselling Form',
            maxlength: 100
        },
        extraFields: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },
        status: {
            type: String,
            enum: LEAD_STATUSES,
            default: 'New'
        },
        notes: {
            type: String,
            trim: true,
            default: '',
            maxlength: 2000
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        versionKey: false
    }
);

leadSchema.index({ createdAt: -1 });
leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ destination: 1 });
leadSchema.index({ sourcePage: 1 });

module.exports = mongoose.model('Lead', leadSchema);
module.exports.LEAD_STATUSES = LEAD_STATUSES;
