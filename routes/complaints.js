const express = require('express');
const router = express.Router();
const fileHandler = require('../utils/fileHandler');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure file upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const folder = file.mimetype.startsWith('image/') ? 'photos' : 'videos';
        const uploadPath = path.join(__dirname, '..', 'uploads', folder);

        // Ensure directory exists
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}_${file.originalname}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
        const allowedVideoTypes = /mp4|mov|avi|mkv|webm/;
        const extname = path.extname(file.originalname).toLowerCase();

        if (file.mimetype.startsWith('image/')) {
            if (allowedImageTypes.test(extname.slice(1))) {
                cb(null, true);
            } else {
                cb(new Error('Only image files are allowed (jpg, png, gif, webp)'));
            }
        } else if (file.mimetype.startsWith('video/')) {
            if (allowedVideoTypes.test(extname.slice(1))) {
                cb(null, true);
            } else {
                cb(new Error('Only video files are allowed (mp4, mov, avi, mkv, webm)'));
            }
        } else {
            cb(new Error('Only image and video files are allowed'));
        }
    }
});

// Middleware to check authentication
const requireAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }
    next();
};

// Create new complaint
router.post('/create', requireAuth, upload.single('file'), async (req, res) => {
    try {
        const { title, description, category, type } = req.body;

        // Validate input
        if (!title || !description || !category || !type) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Get user info
        const user = await fileHandler.findById('users.json', req.session.userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Create complaint object
        const complaint = {
            id: `complaint_${Date.now()}`,
            userId: user.id,
            userName: user.name,
            userEmail: user.email,
            userDepartment: user.department,
            userRollNumber: user.rollNumber,
            title,
            description,
            category,
            type,
            filePath: req.file ? `/uploads/${req.file.mimetype.startsWith('image/') ? 'photos' : 'videos'}/${req.file.filename}` : null,
            fileName: req.file ? req.file.originalname : null,
            status: 'pending',
            priority: 'medium',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            assignedTo: null,
            assignedToName: null,
            resolvedAt: null,
            adminComments: []
        };

        // Save complaint
        await fileHandler.addItem('complaints.json', complaint);

        res.json({
            success: true,
            message: 'Complaint submitted successfully',
            complaint
        });
    } catch (error) {
        console.error('Create complaint error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while creating complaint'
        });
    }
});

// Get all complaints (Admin only)
router.get('/all', requireAuth, async (req, res) => {
    try {
        // Check if user is admin
        if (req.session.userRole !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin only.'
            });
        }

        const complaints = await fileHandler.readJSON('complaints.json');

        // Sort by creation date (newest first)
        complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json({
            success: true,
            complaints,
            total: complaints.length
        });
    } catch (error) {
        console.error('Get all complaints error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching complaints'
        });
    }
});

// Get user's own complaints
router.get('/my-complaints', requireAuth, async (req, res) => {
    try {
        const complaints = await fileHandler.findBy('complaints.json', {
            userId: req.session.userId
        });

        // Sort by creation date (newest first)
        complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json({
            success: true,
            complaints,
            total: complaints.length
        });
    } catch (error) {
        console.error('Get my complaints error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching complaints'
        });
    }
});

// Get single complaint by ID
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const complaint = await fileHandler.findById('complaints.json', req.params.id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        // Check if user has access to this complaint
        if (req.session.userRole !== 'admin' && complaint.userId !== req.session.userId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        res.json({
            success: true,
            complaint
        });
    } catch (error) {
        console.error('Get complaint error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching complaint'
        });
    }
});

// Update complaint status (Admin only)
router.put('/update/:id', requireAuth, async (req, res) => {
    try {
        // Check if user is admin
        if (req.session.userRole !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin only.'
            });
        }

        const { status, priority, adminComment } = req.body;

        // Get admin info
        const admin = await fileHandler.findById('users.json', req.session.userId);

        // Prepare updates
        const updates = {
            updatedAt: new Date().toISOString()
        };

        if (status) {
            updates.status = status;
            if (status === 'resolved') {
                updates.resolvedAt = new Date().toISOString();
            }
            if (status === 'in-progress' && !updates.assignedTo) {
                updates.assignedTo = admin.id;
                updates.assignedToName = admin.name;
            }
        }

        if (priority) {
            updates.priority = priority;
        }

        // Add admin comment if provided
        if (adminComment) {
            const complaint = await fileHandler.findById('complaints.json', req.params.id);
            updates.adminComments = [
                ...complaint.adminComments,
                {
                    adminId: admin.id,
                    adminName: admin.name,
                    comment: adminComment,
                    timestamp: new Date().toISOString()
                }
            ];
        }

        // Update complaint
        const updatedComplaint = await fileHandler.updateItem('complaints.json', req.params.id, updates);

        res.json({
            success: true,
            message: 'Complaint updated successfully',
            complaint: updatedComplaint
        });
    } catch (error) {
        console.error('Update complaint error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error while updating complaint'
        });
    }
});

// Delete complaint (Admin only)
router.delete('/delete/:id', requireAuth, async (req, res) => {
    try {
        // Check if user is admin
        if (req.session.userRole !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin only.'
            });
        }

        await fileHandler.deleteItem('complaints.json', req.params.id);

        res.json({
            success: true,
            message: 'Complaint deleted successfully'
        });
    } catch (error) {
        console.error('Delete complaint error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting complaint'
        });
    }
});

// Get complaint statistics (Admin only)
router.get('/stats/overview', requireAuth, async (req, res) => {
    try {
        // Check if user is admin
        if (req.session.userRole !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin only.'
            });
        }

        const complaints = await fileHandler.readJSON('complaints.json');

        const stats = {
            total: complaints.length,
            pending: complaints.filter(c => c.status === 'pending').length,
            inProgress: complaints.filter(c => c.status === 'in-progress').length,
            resolved: complaints.filter(c => c.status === 'resolved').length,
            rejected: complaints.filter(c => c.status === 'rejected').length,
            byCategory: {},
            byPriority: {
                low: complaints.filter(c => c.priority === 'low').length,
                medium: complaints.filter(c => c.priority === 'medium').length,
                high: complaints.filter(c => c.priority === 'high').length
            }
        };

        // Count by category
        complaints.forEach(c => {
            stats.byCategory[c.category] = (stats.byCategory[c.category] || 0) + 1;
        });

        res.json({
            success: true,
            stats
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching statistics'
        });
    }
});

module.exports = router;
