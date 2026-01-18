# College Complaint Management System

A simple and efficient complaint management system for colleges built with HTML, CSS, JavaScript, Node.js, and JSON file storage.

## 🚀 Features

### For Students:
- ✅ Register and login
- ✅ Submit complaints with text, photos, or videos
- ✅ View all submitted complaints
- ✅ Track complaint status (Pending, In Progress, Resolved, Rejected)
- ✅ View admin comments and updates
- ✅ Dashboard with statistics

### For Admins:
- ✅ View all complaints from students
- ✅ Filter complaints by status, priority, category
- ✅ Update complaint status and priority
- ✅ Add comments to complaints
- ✅ View detailed complaint information
- ✅ Dashboard with comprehensive statistics
- ✅ Media preview (photos/videos)

## 📋 Tech Stack

**Frontend:**
- HTML5
- CSS3 (Modern design with animations)
- Vanilla JavaScript

**Backend:**
- Node.js
- Express.js
- Multer (File uploads)
- bcrypt (Password hashing)
- express-session (Session management)

**Data Storage:**
- JSON Files (users.json, complaints.json)
- Local File System (for photos/videos)

## 📁 Project Structure

```
college_complaint_management_system/
├── data/                       # JSON data storage
│   ├── users.json
│   ├── complaints.json
│   └── config.json
├── public/                     # Frontend files
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js
│   │   ├── student-dashboard.js
│   │   └── admin-dashboard.js
│   ├── index.html
│   ├── student-dashboard.html
│   └── admin-dashboard.html
├── routes/                     # API routes
│   ├── auth.js
│   └── complaints.js
├── uploads/                    # Uploaded files
│   ├── photos/
│   └── videos/
├── utils/                      # Utility functions
│   └── fileHandler.js
├── server.js                   # Main server file
└── package.json
```

## 🛠️ Installation

1. **Install Node.js** (if not already installed)
   - Download from: https://nodejs.org/

2. **Install Dependencies**
   ```bash
   npm install
   ```

## ▶️ Running the Application

1. **Start the server:**
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

2. **Open your browser and navigate to:**
   ```
   http://localhost:3000
   ```

## 👥 Usage

### First Time Setup:

1. **Register as a Student:**
   - Go to Student Portal
   - Click "Register" tab
   - Fill in your details
   - Login with your credentials

2. **Register as an Admin:**
   - Go to Admin Portal
   - Click "Register" tab
   - Fill in your details
   - Login with your credentials

### Student Workflow:

1. Login to Student Dashboard
2. Click "New Complaint" button
3. Fill in the complaint details
4. Choose complaint type (Text, Photo, or Video)
5. Upload media if required
6. Submit complaint
7. Track status on dashboard

### Admin Workflow:

1. Login to Admin Dashboard
2. View all complaints in table format
3. Use filters to find specific complaints
4. Click "Update" button to change status/priority
5. Add comments for students
6. View detailed information with "View Details" button

## 🎨 Features Highlights

- **Modern UI Design** - Clean and professional interface
- **Responsive** - Works on desktop, tablet, and mobile
- **Real-time Updates** - See changes immediately
- **File Upload Support** - Photos and videos up to 10MB
- **Secure Authentication** - Password hashing with bcrypt
- **Session Management** - Secure user sessions
- **Statistics Dashboard** - Visual overview of complaints
- **Advanced Filtering** - Filter by status, priority, category, and search

## 📊 Complaint Categories

- Infrastructure
- IT Services
- Hostel
- Canteen
- Library
- Transport
- Classroom
- Other

## 🔒 Security Features

- Password hashing using bcrypt
- Session-based authentication
- Role-based access control (Student/Admin)
- File type validation
- File size limits

## 🐛 Troubleshooting

**Port already in use:**
```bash
# Change the PORT in server.js or set environment variable
PORT=3001 npm start
```

**Cannot upload files:**
- Check that uploads/photos and uploads/videos directories exist
- Verify file size is under 10MB
- Ensure file type is supported

**Session issues:**
- Clear browser cookies
- Restart the server

## 📝 Notes

- Data is stored in JSON files in the `data/` directory
- Uploaded files are stored in `uploads/photos/` and `uploads/videos/`
- Default session expires after 24 hours
- Maximum file upload size: 10MB

## 🚀 Future Enhancements

- Email notifications
- Export complaints to PDF/Excel
- Advanced analytics and reporting
- Multi-language support
- Dark mode
- Real-time notifications using WebSockets

## 📄 License

MIT License - Feel free to use this project for educational purposes.

## 👨‍💻 Support

For issues or questions, please check the code comments or create an issue in the repository.

---

**Built with ❤️ for efficient college complaint management**
