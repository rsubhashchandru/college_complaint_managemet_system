let currentUser = null;
let complaints = [];

// Initialize dashboard
async function init() {
    await checkAuth();
    await loadComplaints();
}

// Check authentication
async function checkAuth() {
    try {
        const response = await fetch('/api/auth/me');
        const result = await response.json();

        if (!result.success || result.user.role !== 'student') {
            window.location.href = '/';
            return;
        }

        currentUser = result.user;
        document.getElementById('userName').textContent = currentUser.name;
        document.getElementById('userEmail').textContent = currentUser.email;
    } catch (error) {
        console.error('Auth check error:', error);
        window.location.href = '/';
    }
}

// Load complaints
async function loadComplaints() {
    try {
        const response = await fetch('/api/complaints/my-complaints');
        const result = await response.json();

        if (result.success) {
            complaints = result.complaints;
            updateStats();
            renderComplaints();
        } else {
            showAlert('Failed to load complaints', 'error');
        }
    } catch (error) {
        console.error('Load complaints error:', error);
        showAlert('Network error while loading complaints', 'error');
    }
}

// Update statistics
function updateStats() {
    const total = complaints.length;
    const pending = complaints.filter(c => c.status === 'pending').length;
    const inProgress = complaints.filter(c => c.status === 'in-progress').length;
    const resolved = complaints.filter(c => c.status === 'resolved').length;

    document.getElementById('totalComplaints').textContent = total;
    document.getElementById('pendingComplaints').textContent = pending;
    document.getElementById('inProgressComplaints').textContent = inProgress;
    document.getElementById('resolvedComplaints').textContent = resolved;
}

// Render complaints
function renderComplaints() {
    const container = document.getElementById('complaintsContainer');

    if (complaints.length === 0) {
        container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📝</div>
        <div class="empty-state-title">No complaints yet</div>
        <p>Click "New Complaint" to submit your first complaint</p>
      </div>
    `;
        return;
    }

    container.innerHTML = complaints.map(complaint => `
    <div class="complaint-card ${complaint.status}" onclick="viewComplaint('${complaint.id}')">
      <div class="complaint-header">
        <div>
          <h3 class="complaint-title">${escapeHtml(complaint.title)}</h3>
          <div class="complaint-meta">
            <span class="badge badge-${complaint.status}">${complaint.status}</span>
            <span class="badge badge-${complaint.priority}">${complaint.priority}</span>
            <span class="badge" style="background: var(--gray-100); color: var(--text-secondary);">
              ${escapeHtml(complaint.category)}
            </span>
          </div>
        </div>
      </div>
      <p class="complaint-description">${escapeHtml(complaint.description)}</p>
      ${complaint.filePath ? `
        <div class="media-preview">
          ${complaint.type === 'photo'
                ? `<img src="${complaint.filePath}" alt="Complaint image">`
                : `<video controls><source src="${complaint.filePath}"></video>`
            }
        </div>
      ` : ''}
      <div class="complaint-footer">
        <span class="complaint-date">
          📅 ${formatDate(complaint.createdAt)}
        </span>
        ${complaint.adminComments.length > 0
            ? `<span class="badge badge-in-progress">💬 ${complaint.adminComments.length} comment(s)</span>`
            : ''
        }
      </div>
    </div>
  `).join('');
}

// View complaint details
async function viewComplaint(id) {
    try {
        const response = await fetch(`/api/complaints/${id}`);
        const result = await response.json();

        if (result.success) {
            const complaint = result.complaint;
            const detailsContainer = document.getElementById('complaintDetailsContainer');

            detailsContainer.innerHTML = `
        <div class="form-group">
          <label class="form-label">Title</label>
          <p style="font-weight: 600; font-size: 1.125rem;">${escapeHtml(complaint.title)}</p>
        </div>

        <div class="form-group">
          <label class="form-label">Status & Priority</label>
          <div style="display: flex; gap: 8px;">
            <span class="badge badge-${complaint.status}">${complaint.status}</span>
            <span class="badge badge-${complaint.priority}">${complaint.priority}</span>
            <span class="badge" style="background: var(--gray-100); color: var(--text-secondary);">
              ${escapeHtml(complaint.category)}
            </span>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Description</label>
          <p>${escapeHtml(complaint.description)}</p>
        </div>

        ${complaint.filePath ? `
          <div class="form-group">
            <label class="form-label">Attachment</label>
            <div class="media-preview">
              ${complaint.type === 'photo'
                        ? `<img src="${complaint.filePath}" alt="Complaint image" style="max-width: 100%;">`
                        : `<video controls style="max-width: 100%;"><source src="${complaint.filePath}"></video>`
                    }
            </div>
          </div>
        ` : ''}

        <div class="form-group">
          <label class="form-label">Submitted On</label>
          <p>${formatDate(complaint.createdAt)}</p>
        </div>

        ${complaint.assignedToName ? `
          <div class="form-group">
            <label class="form-label">Assigned To</label>
            <p>${escapeHtml(complaint.assignedToName)}</p>
          </div>
        ` : ''}

        ${complaint.resolvedAt ? `
          <div class="form-group">
            <label class="form-label">Resolved On</label>
            <p>${formatDate(complaint.resolvedAt)}</p>
          </div>
        ` : ''}

        ${complaint.adminComments.length > 0 ? `
          <div class="form-group">
            <label class="form-label">Admin Comments</label>
            ${complaint.adminComments.map(comment => `
              <div style="background: var(--gray-50); padding: 12px; border-radius: var(--border-radius-sm); margin-bottom: 8px;">
                <div style="font-weight: 600; margin-bottom: 4px;">${escapeHtml(comment.adminName)}</div>
                <div style="color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 8px;">
                  ${formatDate(comment.timestamp)}
                </div>
                <div>${escapeHtml(comment.comment)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      `;

            document.getElementById('viewComplaintModal').classList.add('active');
        } else {
            showAlert('Failed to load complaint details', 'error');
        }
    } catch (error) {
        console.error('View complaint error:', error);
        showAlert('Network error', 'error');
    }
}

// Close view complaint modal
function closeViewComplaintModal() {
    document.getElementById('viewComplaintModal').classList.remove('active');
}

// Open new complaint modal
function openNewComplaintModal() {
    document.getElementById('newComplaintModal').classList.add('active');
    document.getElementById('newComplaintForm').reset();
    document.getElementById('fileUploadGroup').classList.add('hidden');
    document.getElementById('formAlert').innerHTML = '';
}

// Close new complaint modal
function closeNewComplaintModal() {
    document.getElementById('newComplaintModal').classList.remove('active');
}

// Toggle file upload based on type
function toggleFileUpload() {
    const type = document.getElementById('complaintType').value;
    const fileGroup = document.getElementById('fileUploadGroup');
    const fileInput = document.getElementById('fileInput');

    if (type === 'photo' || type === 'video') {
        fileGroup.classList.remove('hidden');
        fileInput.required = true;
        fileInput.accept = type === 'photo' ? 'image/*' : 'video/*';
    } else {
        fileGroup.classList.add('hidden');
        fileInput.required = false;
        fileInput.value = '';
    }
}

// Submit complaint
async function submitComplaint() {
    const form = document.getElementById('newComplaintForm');
    const formData = new FormData(form);

    // Validate form
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const type = formData.get('type');
    const fileInput = document.getElementById('fileInput');

    // Validate file if required
    if ((type === 'photo' || type === 'video') && !fileInput.files[0]) {
        showFormAlert('Please select a file', 'error');
        return;
    }

    try {
        const response = await fetch('/api/complaints/create', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            showAlert('Complaint submitted successfully!', 'success');
            closeNewComplaintModal();
            await loadComplaints();
        } else {
            showFormAlert(result.message || 'Failed to submit complaint', 'error');
        }
    } catch (error) {
        console.error('Submit complaint error:', error);
        showFormAlert('Network error. Please try again.', 'error');
    }
}

// Show form alert
function showFormAlert(message, type) {
    const alertDiv = document.getElementById('formAlert');
    alertDiv.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
}

// Logout
async function logout() {
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/';
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = '/';
    }
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.position = 'fixed';
    alertDiv.style.top = '20px';
    alertDiv.style.right = '20px';
    alertDiv.style.zIndex = '9999';
    alertDiv.style.minWidth = '300px';
    alertDiv.style.animation = 'slideDown 0.3s ease';

    document.body.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3000);
}

// Close modals on background click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Initialize on page load
init();
