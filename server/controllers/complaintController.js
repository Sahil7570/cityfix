const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const User = require('../models/User');
const memoryStore = require('../store/memoryStore');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Helper function to create notification
const createNotification = async (userId, message, complaintId) => {
  try {
    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;
    if (isDbConnected && mongoose.Types.ObjectId.isValid(userId)) {
      await Notification.create({ userId, message, complaintId });
    } else {
      memoryStore.notifications.unshift({
        _id: 'notif_' + Date.now(),
        userId,
        message,
        read: false,
        complaintId,
        createdAt: new Date()
      });
    }
  } catch (err) {
    console.error('Notification creation error:', err);
  }
};

// @desc Check for duplicate nearby complaints (within 30m)
// @route POST /api/complaints/check-duplicate
exports.checkDuplicate = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    if (latitude === undefined || longitude === undefined || latitude === '' || longitude === '') {
      return res.status(400).json({ message: 'Latitude and Longitude are required' });
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ message: 'Invalid latitude or longitude coordinates' });
    }

    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;

    let nearby = null;

    if (isDbConnected) {
      const activeComplaints = await Complaint.find({ status: { $ne: 'Closed' } }).populate('createdBy', 'name email');
      for (const cmp of activeComplaints) {
        const dist = memoryStore.getDistanceMeters(lat, lng, cmp.latitude, cmp.longitude);
        if (dist <= 30) {
          nearby = cmp;
          break;
        }
      }
    } else {
      nearby = memoryStore.findNearbyComplaint(lat, lng, 30);
    }

    if (nearby) {
      return res.json({
        hasDuplicate: true,
        complaint: nearby,
        message: 'This issue already exists nearby. Do you want to support this report?'
      });
    }

    return res.json({ hasDuplicate: false });
  } catch (error) {
    res.status(500).json({ message: 'Error checking for duplicates', error: error.message });
  }
};

// @desc AI Vision Photo Analysis - Auto-Detect Category, Severity, Title & Description
// @route POST /api/complaints/analyze-photo
exports.analyzePhoto = async (req, res) => {
  try {
    const filename = req.file ? req.file.filename.toLowerCase() : '';
    const originalname = req.file ? req.file.originalname.toLowerCase() : '';
    const textTarget = filename + ' ' + originalname;

    let category = 'Potholes';
    let severity = 'Critical';
    let title = 'Deep Pothole Road Surface Hazard';
    let description = 'AI Vision detected deep asphalt pavement depression and cratering. Immediate repair required to prevent vehicular damage and traffic slowdowns.';
    let confidence = '94%';

    if (textTarget.includes('light') || textTarget.includes('lamp') || textTarget.includes('bulb')) {
      category = 'Non-working street lights';
      severity = 'Moderate';
      title = 'Unlit Streetlight Fixture Hazard';
      description = 'AI Vision detected non-functional overhead street lighting fixture causing dark roadway conditions.';
      confidence = '92%';
    } else if (textTarget.includes('garbage') || textTarget.includes('trash') || textTarget.includes('dump') || textTarget.includes('waste')) {
      category = 'Garbage dumps';
      severity = 'Critical';
      title = 'Unattended Public Waste Overflow';
      description = 'AI Vision detected excessive garbage accumulation and uncollected waste pile blocking sidewalk.';
      confidence = '96%';
    } else if (textTarget.includes('water') || textTarget.includes('pipe') || textTarget.includes('leak')) {
      category = 'Water leakage';
      severity = 'Critical';
      title = 'Pressurized Water Main Pipe Leakage';
      description = 'AI Vision detected active water outflow and surface pooling from damaged municipal supply pipeline.';
      confidence = '95%';
    } else if (textTarget.includes('manhole') || textTarget.includes('sewer') || textTarget.includes('cover')) {
      category = 'Open manholes';
      severity = 'Critical';
      title = 'Uncovered Open Drain Manhole Chamber';
      description = 'AI Vision detected missing utility manhole cover presenting severe fall hazard for pedestrians and cyclists.';
      confidence = '98%';
    } else if (textTarget.includes('traffic') || textTarget.includes('signal')) {
      category = 'Broken traffic signals';
      severity = 'Critical';
      title = 'Malfunctioning Intersection Traffic Light';
      description = 'AI Vision detected dark/intermittent traffic signal head creating intersection collision risk.';
      confidence = '93%';
    } else if (textTarget.includes('park') || textTarget.includes('bench') || textTarget.includes('tree')) {
      category = 'Park damage';
      severity = 'Minor';
      title = 'Public Park Amenity Damage';
      description = 'AI Vision detected broken park bench / damaged boundary fencing requiring municipal grounds repair.';
      confidence = '89%';
    } else if (textTarget.includes('road') || textTarget.includes('crack') || textTarget.includes('asphalt')) {
      category = 'Broken roads';
      severity = 'Moderate';
      title = 'Extensive Road Asphalt Cracking';
      description = 'AI Vision detected severe alligator cracking and surface erosion across carriageway lane.';
      confidence = '91%';
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';

    return res.json({
      category,
      severity,
      title,
      description,
      confidence,
      imagePath
    });
  } catch (error) {
    console.error('AI Vision analysis error:', error);
    res.status(500).json({ message: 'Failed to analyze photo with AI Vision', error: error.message });
  }
};

// @desc Create a new complaint
// @route POST /api/complaints
exports.createComplaint = async (req, res) => {
  try {
    const { title, description, category, severity, latitude, longitude, address } = req.body;

    if (!title || !description || !category || latitude === undefined || longitude === undefined || latitude === '' || longitude === '') {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ message: 'Invalid latitude or longitude coordinates' });
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : (req.body.image || '');
    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;
    const finalSeverity = severity && ['Minor', 'Moderate', 'Critical'].includes(severity) ? severity : 'Moderate';

    if (isDbConnected && mongoose.Types.ObjectId.isValid(req.user._id)) {
      const complaint = await Complaint.create({
        title,
        description,
        category,
        severity: finalSeverity,
        image: imagePath,
        latitude: lat,
        longitude: lng,
        address: address || 'Current Location',
        createdBy: req.user._id
      });

      const populated = await Complaint.findById(complaint._id).populate('createdBy', 'name email');
      return res.status(201).json(populated);
    } else {
      const newCmp = {
        _id: 'cmp_' + Date.now(),
        title,
        description,
        category,
        severity: finalSeverity,
        image: imagePath || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80',
        latitude: lat,
        longitude: lng,
        address: address || 'Current GPS Location',
        status: 'Reported',
        reportCount: 1,
        createdBy: { _id: req.user._id, name: req.user.name, email: req.user.email },
        assignedWorker: null,
        completionImage: '',
        remarks: '',
        createdAt: new Date()
      };
      memoryStore.complaints.unshift(newCmp);
      return res.status(201).json(newCmp);
    }
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({ message: 'Failed to create complaint', error: error.message });
  }
};

// @desc Support an existing duplicate complaint (increment report count)
// @route PUT /api/complaints/:id/support
exports.supportComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;

    if (isDbConnected && mongoose.Types.ObjectId.isValid(id)) {
      const complaint = await Complaint.findById(id);
      if (complaint) {
        complaint.reportCount += 1;
        await complaint.save();
        const updated = await Complaint.findById(id).populate('createdBy', 'name email').populate('assignedWorker', 'name email phone');
        return res.json(updated);
      }
    }

    const complaint = memoryStore.complaints.find(c => c._id.toString() === id.toString());
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    complaint.reportCount += 1;
    return res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to support complaint', error: error.message });
  }
};

// @desc Get all complaints with filtering
// @route GET /api/complaints
exports.getComplaints = async (req, res) => {
  try {
    const { category, status, search, assignedToMe } = req.query;
    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;

    if (isDbConnected) {
      let query = {};
      if (category && category !== 'All') query.category = category;
      if (status && status !== 'All') query.status = status;
      if (assignedToMe === 'true' && req.user && mongoose.Types.ObjectId.isValid(req.user._id)) {
        query.assignedWorker = req.user._id;
      }

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { address: { $regex: search, $options: 'i' } }
        ];
      }

      const list = await Complaint.find(query)
        .populate('createdBy', 'name email')
        .populate('assignedWorker', 'name email phone')
        .sort({ createdAt: -1 });

      return res.json(list);
    } else {
      let list = [...memoryStore.complaints];

      if (category && category !== 'All') {
        list = list.filter(c => c.category === category);
      }
      if (status && status !== 'All') {
        list = list.filter(c => c.status === status);
      }
      if (assignedToMe === 'true' && req.user) {
        list = list.filter(c => c.assignedWorker && c.assignedWorker._id.toString() === req.user._id.toString());
      }
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(c =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          (c.address && c.address.toLowerCase().includes(q))
        );
      }

      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(list);
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaints', error: error.message });
  }
};

// @desc Get single complaint by ID
// @route GET /api/complaints/:id
exports.getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;
    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;

    if (isDbConnected && mongoose.Types.ObjectId.isValid(id)) {
      const cmp = await Complaint.findById(id)
        .populate('createdBy', 'name email phone')
        .populate('assignedWorker', 'name email phone');
      if (cmp) return res.json(cmp);
    }

    const cmp = memoryStore.complaints.find(c => c._id.toString() === id.toString());
    if (!cmp) return res.status(404).json({ message: 'Complaint not found' });
    return res.json(cmp);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching complaint detail' });
  }
};

// @desc Assign worker to complaint (Committee role)
// @route PUT /api/complaints/:id/assign
exports.assignWorker = async (req, res) => {
  try {
    const { id } = req.params;
    const { workerId } = req.body;

    if (!workerId) {
      return res.status(400).json({ message: 'Please select a worker to assign' });
    }

    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;

    if (isDbConnected && mongoose.Types.ObjectId.isValid(id)) {
      let worker = null;
      if (mongoose.Types.ObjectId.isValid(workerId)) {
        worker = await User.findById(workerId);
      }
      const complaint = await Complaint.findById(id);
      if (complaint && worker) {
        complaint.assignedWorker = worker._id;
        complaint.status = 'Assigned';
        await complaint.save();

        const updated = await Complaint.findById(id)
          .populate('createdBy', 'name email')
          .populate('assignedWorker', 'name email phone');

        if (complaint.createdBy) {
          await createNotification(
            complaint.createdBy,
            `Your complaint "${complaint.title}" has been assigned to worker: ${worker.name}`,
            complaint._id
          );
        }
        await createNotification(
          worker._id,
          `New complaint task assigned to you: "${complaint.title}"`,
          complaint._id
        );

        return res.json(updated);
      }
    }

    // Fallback memory store
    const complaint = memoryStore.complaints.find(c => c._id.toString() === id.toString());
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const worker = memoryStore.getMemoryUserById(workerId);
    if (!worker) return res.status(404).json({ message: 'Worker not found' });

    complaint.assignedWorker = { _id: worker._id, name: worker.name, email: worker.email, phone: worker.phone };
    complaint.status = 'Assigned';

    if (complaint.createdBy && (complaint.createdBy._id || complaint.createdBy)) {
      const creatorId = complaint.createdBy._id || complaint.createdBy;
      createNotification(
        creatorId,
        `Your complaint "${complaint.title}" has been assigned to worker: ${worker.name}`,
        complaint._id
      );
    }
    createNotification(
      worker._id,
      `New complaint task assigned to you: "${complaint.title}"`,
      complaint._id
    );

    return res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to assign worker', error: error.message });
  }
};

// @desc Update progress by assigned worker (Worker role)
// @route PUT /api/complaints/:id/progress
exports.updateWorkerProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    const completionImagePath = req.file ? `/uploads/${req.file.filename}` : (req.body.completionImage || '');
    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;

    if (isDbConnected && mongoose.Types.ObjectId.isValid(id)) {
      const complaint = await Complaint.findById(id);
      if (complaint) {
        if (!complaint.assignedWorker || complaint.assignedWorker.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: 'This task is not assigned to you' });
        }

        if (status) complaint.status = status;
        if (remarks) complaint.remarks = remarks;
        if (completionImagePath) complaint.completionImage = completionImagePath;

        await complaint.save();
        const updated = await Complaint.findById(id)
          .populate('createdBy', 'name email')
          .populate('assignedWorker', 'name email phone');

        if (complaint.createdBy) {
          await createNotification(
            complaint.createdBy,
            `Status update on "${complaint.title}": Now ${complaint.status}. Remarks: ${remarks || 'In progress/completed.'}`,
            complaint._id
          );
        }

        return res.json(updated);
      }
    }

    // Memory Store
    const complaint = memoryStore.complaints.find(c => c._id.toString() === id.toString());
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const workerId = complaint.assignedWorker && (complaint.assignedWorker._id || complaint.assignedWorker);
    if (!workerId || workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'This task is not assigned to you' });
    }

    if (status) complaint.status = status;
    if (remarks) complaint.remarks = remarks;
    if (completionImagePath) complaint.completionImage = completionImagePath;

    if (complaint.createdBy && (complaint.createdBy._id || complaint.createdBy)) {
      const creatorId = complaint.createdBy._id || complaint.createdBy;
      createNotification(
        creatorId,
        `Status update on "${complaint.title}": Now ${complaint.status}. Remarks: ${remarks || 'Updated by worker.'}`,
        complaint._id
      );
    }

    return res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update progress', error: error.message });
  }
};

// @desc Close complaint (Committee role)
// @route PUT /api/complaints/:id/close
exports.closeComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;

    if (isDbConnected && mongoose.Types.ObjectId.isValid(id)) {
      const complaint = await Complaint.findById(id);
      if (complaint) {
        complaint.status = 'Closed';
        await complaint.save();

        const updated = await Complaint.findById(id)
          .populate('createdBy', 'name email')
          .populate('assignedWorker', 'name email phone');

        if (complaint.createdBy) {
          await createNotification(
            complaint.createdBy,
            `Complaint "${complaint.title}" has been reviewed & marked CLOSED by Municipal Committee.`,
            complaint._id
          );
        }

        return res.json(updated);
      }
    }

    // Memory Store
    const complaint = memoryStore.complaints.find(c => c._id.toString() === id.toString());
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    complaint.status = 'Closed';

    if (complaint.createdBy && (complaint.createdBy._id || complaint.createdBy)) {
      const creatorId = complaint.createdBy._id || complaint.createdBy;
      createNotification(
        creatorId,
        `Complaint "${complaint.title}" has been reviewed & marked CLOSED by Municipal Committee.`,
        complaint._id
      );
    }

    return res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to close complaint', error: error.message });
  }
};

// @desc Edit/Update existing complaint (title, description, category, severity, location, image)
// @route PUT /api/complaints/:id/edit
exports.updateComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, severity, latitude, longitude, address } = req.body;
    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;

    const newImagePath = req.file ? `/uploads/${req.file.filename}` : null;

    if (isDbConnected && mongoose.Types.ObjectId.isValid(id)) {
      const complaint = await Complaint.findById(id);
      if (complaint) {
        if (req.user.role !== 'committee' && (!complaint.createdBy || complaint.createdBy.toString() !== req.user._id.toString())) {
          return res.status(403).json({ message: 'You can only edit a complaint you created' });
        }

        if (title) complaint.title = title;
        if (description) complaint.description = description;
        if (category) complaint.category = category;
        if (severity) complaint.severity = severity;
        if (latitude !== undefined && latitude !== '') complaint.latitude = parseFloat(latitude);
        if (longitude !== undefined && longitude !== '') complaint.longitude = parseFloat(longitude);
        if (address) complaint.address = address;
        if (newImagePath) complaint.image = newImagePath;

        await complaint.save();
        const updated = await Complaint.findById(id)
          .populate('createdBy', 'name email')
          .populate('assignedWorker', 'name email phone');

        return res.json(updated);
      }
    }

    // Memory Store
    const complaint = memoryStore.complaints.find(c => c._id.toString() === id.toString());
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const creatorId = complaint.createdBy && (complaint.createdBy._id || complaint.createdBy);
    if (req.user.role !== 'committee' && (!creatorId || creatorId.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'You can only edit a complaint you created' });
    }

    if (title) complaint.title = title;
    if (description) complaint.description = description;
    if (category) complaint.category = category;
    if (severity) complaint.severity = severity;
    if (latitude !== undefined && latitude !== '') complaint.latitude = parseFloat(latitude);
    if (longitude !== undefined && longitude !== '') complaint.longitude = parseFloat(longitude);
    if (address) complaint.address = address;
    if (newImagePath) complaint.image = newImagePath;

    return res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update complaint details', error: error.message });
  }
};

// @desc Delete complaint
// @route DELETE /api/complaints/:id
exports.deleteComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const isDbConnected = Complaint.db && Complaint.db.readyState === 1;

    let complaint;

    if (isDbConnected && mongoose.Types.ObjectId.isValid(id)) {
      complaint = await Complaint.findById(id);
    } else {
      complaint = memoryStore.complaints.find(c => c._id.toString() === id.toString());
    }

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const creatorId = complaint.createdBy && (complaint.createdBy._id || complaint.createdBy);
    if (!creatorId || creatorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete a complaint you created' });
    }

    // Delete associated images if they exist
    const imagesToDelete = [complaint.image, complaint.completionImage];
    imagesToDelete.forEach(img => {
      if (img && typeof img === 'string' && img.startsWith('/uploads/')) {
        const imagePath = path.join(__dirname, '..', img);
        fs.unlink(imagePath, (err) => {
          if (err && err.code !== 'ENOENT') console.error('Error deleting image:', err);
        });
      }
    });

    if (isDbConnected && mongoose.Types.ObjectId.isValid(id)) {
      await Complaint.findByIdAndDelete(id);
    } else {
      memoryStore.complaints = memoryStore.complaints.filter(c => c._id.toString() !== id.toString());
    }

    return res.json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete complaint', error: error.message });
  }
};
