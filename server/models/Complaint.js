const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please enter a title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please enter a description'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: [
      'Potholes',
      'Broken roads',
      'Non-working street lights',
      'Garbage dumps',
      'Water leakage',
      'Open manholes',
      'Broken traffic signals',
      'Park damage',
      'Other'
    ]
  },
  severity: {
    type: String,
    enum: ['Minor', 'Moderate', 'Critical'],
    default: 'Moderate'
  },
  image: {
    type: String,
    default: ''
  },
  imagePublicId: {
    type: String,
    default: ''
  },
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  },
  address: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Reported', 'Assigned', 'In Progress', 'Completed', 'Closed'],
    default: 'Reported'
  },
  reportCount: {
    type: Number,
    default: 1
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedWorker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  completionImage: {
    type: String,
    default: ''
  },
  completionImagePublicId: {
    type: String,
    default: ''
  },
  remarks: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Complaint', ComplaintSchema);
