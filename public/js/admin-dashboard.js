let currentUser = null;
let allComplaints = [];
let filteredComplaints = [];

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

        if (!result.success || result.user.role !== 'admin') {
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

// Load all complaints
async function loadComplaints() {
    try {
        const response = await fetch('/api/complaints/all');
        const result = await response.json();

        if (result.success) {
            allComplaints = result.complaints;
            filteredComplaints = allComplaints;
            updateStats();
            renderTable();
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
    const total = allComplaints.length;
    const pending = allComplaints.filter(c => c.status === 'pending').length;
    const inProgress = allComplaints.filter(c => c.status === 'in-progress').length;
    const resolved = allComplaints.filter(c => c.status === 'resolved').length;
    const rejected = allComplaints.filter(c => c.status === 'rejected').length;

    document.getElementById('totalComplaints').textContent = total;
    document.getElementById('pendingComplaints').textContent = pending;
    document.getElementById('inProgressComplaints').textContent = inProgress;
    document.getElementById('resolvedComplaints').textContent = resolved;
    document.getElementById('rejectedComplaints').textContent = rejected;
}

// Apply filters
function applyFilters() {
    const statusFilter = document.getElementById('filterStatus').value;
    const priorityFilter = document.getElementById('filterPriority').value;
    const categoryFilter = document.getElementById('filterCategory').value;
    const searchQuery = document.getElementById('searchInput').value.toLowerCase();

    filteredComplaints = allComplaints.filter(complaint => {
        const matchesStatus = !statusFilter || complaint.status === statusFilter;
        const matchesPriority = !priorityFilter || complaint.priority === priorityFilter;
        const matchesCategory = !categoryFilter || complaint.category === categoryFilter;
        const matchesSearch = !searchQuery ||
            complaint.title.toLowerCase().includes(searchQuery) ||
            complaint.description.toLowerCase().includes(searchQuery) ||
            complaint.userName.toLowerCase().includes(searchQuery);

        return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
    });

    renderTable();
}

// Render complaints table
function renderTable() {
    const container = document.getElementById('complaintsTableContainer');
    document.getElementById('filteredCount').textContent = filteredComplaints.length;

    if (filteredComplaints.length === 0) {
        container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📋</div>
        <div class="empty-state-title">No complaints found</div>
        <p>No complaints match your current filters</p>
      </div>
    `;
        return;
    }

    container.innerHTML = `
    <table class="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Student</th>
          <th>Title</th>
          <th>Category</th>
          <th>Status</th>
          <th>Priority</th>
          <th>Date</th>
          <th>Media</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${filteredComplaints.map(complaint => `
          <tr>
            <td style="font-family: monospace; font-size: 0.8125rem;">
              ${complaint.id.substring(0, 12)}...
            </td>
            <td>
              <div style="font-weight: 600;">${escapeHtml(complaint.userName)}</div>
              <div style="font-size: 0.8125rem; color: var(--text-secondary);">
                ${escapeHtml(complaint.userRollNumber || 'N/A')}
              </div>
            </td>
            <td>
              <div style="font-weight: 500; max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${escapeHtml(complaint.title)}
              </div>
            </td>
            <td>
              <span class="badge" style="background: var(--gray-100); color: var(--text-secondary);">
                ${escapeHtml(complaint.category)}
              </span>
            </td>
            <td>
              <span class="badge badge-${complaint.status}">${complaint.status}</span>
            </td>
            <td>
              <span class="badge badge-${complaint.priority}">${complaint.priority}</span>
            </td>
            <td style="font-size: 0.8125rem; color: var(--text-secondary);">
              ${formatDate(complaint.createdAt)}
            </td>
            <td>
              ${complaint.filePath ? `
                ${complaint.type === 'photo'
                ? `<img src="${complaint.filePath}" class="media-thumbnail" onclick="viewMedia('${complaint.filePath}', 'image')" alt="Thumbnail">`
                : `<video src="${complaint.filePath}" class="media-thumbnail" onclick="viewMedia('${complaint.filePath}', 'video')"></video>`
            }
              ` : '<span style="color: var(--text-light);">-</span>'}
            </td>
            <td>
              <div class="table-actions">
                <button class="btn btn-sm btn-primary" onclick="openUpdateModal('${complaint.id}')" title="Update">
                  ✏️
                </button>
                <button class="btn btn-sm btn-secondary" onclick="viewDetails('${complaint.id}')" title="View Details">
                  👁️
                </button>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// Open update modal
async function openUpdateModal(id) {
    const complaint = allComplaints.find(c => c.id === id);
    if (!complaint) return;

    document.getElementById('updateComplaintId').value = id;
    document.getElementById('updateStatus').value = complaint.status;
    document.getElementById('updatePriority').value = complaint.priority;
    document.getElementById('adminComment').value = '';
    document.getElementById('updateFormAlert').innerHTML = '';

    // Display complaint info
    document.getElementById('complaintInfo').innerHTML = `
    <div style="font-weight: 600; margin-bottom: 8px; font-size: 1.125rem;">
      ${escapeHtml(complaint.title)}
    </div>
    <div style="color: var(--text-secondary); margin-bottom: 8px;">
      Submitted by: <strong>${escapeHtml(complaint.userName)}</strong> (${escapeHtml(complaint.userEmail)})
    </div>
    <div style="color: var(--text-secondary);">
      ${escapeHtml(complaint.description)}
    </div>
  `;

    document.getElementById('updateComplaintModal').classList.add('active');
}

// Close update modal
function closeUpdateModal() {
    document.getElementById('updateComplaintModal').classList.remove('active');
}

// Update complaint
async function updateComplaint() {
    const id = document.getElementById('updateComplaintId').value;
    const status = document.getElementById('updateStatus').value;
    const priority = document.getElementById('updatePriority').value;
    const adminComment = document.getElementById('adminComment').value.trim();

    const data = {
        status,
        priority,
        adminId: currentUser.id,
        adminName: currentUser.name
    };

    if (adminComment) {
        data.adminComment = adminComment;
    }

    try {
        const response = await fetch(`/api/complaints/update/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            showAlert('Complaint updated successfully!', 'success');
            closeUpdateModal();
            await loadComplaints();
            applyFilters();
        } else {
            showUpdateFormAlert(result.message || 'Failed to update complaint', 'error');
        }
    } catch (error) {
        console.error('Update complaint error:', error);
        showUpdateFormAlert('Network error. Please try again.', 'error');
    }
}

// View complaint details
async function viewDetails(id) {
    try {
        const response = await fetch(`/api/complaints/${id}`);
        const result = await response.json();

        if (result.success) {
            const complaint = result.complaint;
            const detailsContainer = document.getElementById('viewDetailsContainer');

            detailsContainer.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
          <div class="form-group">
            <label class="form-label">Complaint ID</label>
            <p style="font-family: monospace; font-size: 0.875rem;">${complaint.id}</p>
          </div>
          <div class="form-group">
            <label class="form-label">Submitted On</label>
            <p>${formatDate(complaint.createdAt)}</p>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Student Information</label>
          <div style="background: var(--gray-50); padding: 12px; border-radius: var(--border-radius-sm);">
            <div><strong>Name:</strong> ${escapeHtml(complaint.userName)}</div>
            <div><strong>Email:</strong> ${escapeHtml(complaint.userEmail)}</div>
            <div><strong>Roll Number:</strong> ${escapeHtml(complaint.userRollNumber || 'N/A')}</div>
            <div><strong>Department:</strong> ${escapeHtml(complaint.userDepartment || 'N/A')}</div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Title</label>
          <p style="font-weight: 600; font-size: 1.125rem;">${escapeHtml(complaint.title)}</p>
        </div>

        <div class="form-group">
          <label class="form-label">Status & Priority</label>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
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
                        ? `<img src="${complaint.filePath}" alt="Complaint image" style="max-width: 100%; border-radius: var(--border-radius-sm);">`
                        : `<video controls style="max-width: 100%; border-radius: var(--border-radius-sm);"><source src="${complaint.filePath}"></video>`
                    }
            </div>
          </div>
        ` : ''}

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
            <label class="form-label">Admin Comments (${complaint.adminComments.length})</label>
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

            document.getElementById('viewDetailsModal').classList.add('active');
        } else {
            showAlert('Failed to load complaint details', 'error');
        }
    } catch (error) {
        console.error('View details error:', error);
        showAlert('Network error', 'error');
    }
}

// Close view details modal
function closeViewDetailsModal() {
    document.getElementById('viewDetailsModal').classList.remove('active');
}

// View media in modal
function viewMedia(src, type) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
    <div class="modal-content" style="max-width: 90%; max-height: 90vh;">
      <div class="modal-header">
        <h3 class="modal-title">Media Preview</h3>
        <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
      </div>
      <div class="modal-body" style="text-align: center;">
        ${type === 'image'
            ? `<img src="${src}" style="max-width: 100%; max-height: 70vh; border-radius: var(--border-radius);">`
            : `<video controls style="max-width: 100%; max-height: 70vh; border-radius: var(--border-radius);"><source src="${src}"></video>`
        }
      </div>
    </div>
  `;

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });

    document.body.appendChild(modal);
}

// Show update form alert
function showUpdateFormAlert(message, type) {
    const alertDiv = document.getElementById('updateFormAlert');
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
