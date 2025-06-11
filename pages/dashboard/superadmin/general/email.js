import React, { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '@components/layout';
import SidebarNavigation from "@components/settings/navigation";
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';

// Helper for basic email validation
const isValidEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email);
  };
  
  const EmailSettings = () => {
    // State for overall component mode (viewing list or adding/editing)
    const [isAddingEmail, setIsAddingEmail] = useState(false); // True when in "add new email" mode
    const [isEditingCategory, setIsEditingCategory] = useState(false); // True when in "edit category emails" mode
  
    // States for email input and batch management (used by both add and edit modes)
    const [currentEmailInput, setCurrentEmailInput] = useState(''); // Email being typed in the input field
    const [emailsInCurrentBatch, setEmailsInCurrentBatch] = useState([]); // Emails in the current add/edit session
    const [inputError, setInputError] = useState(''); // Error for email input field
  
    // States specific to adding new emails
    const [selectedCategoryForNew, setSelectedCategoryForNew] = useState('General Email'); // Category for newly added emails
  
    // States specific to editing existing categories
    const [editingCategoryName, setEditingCategoryName] = useState(''); // The name of the category currently being edited
  
    // Global email data and loading/saving states
    const [allEmails, setAllEmails] = useState([]); // All emails fetched from API
    const [isSaving, setIsSaving] = useState(false); // Indicates if an API save operation is in progress
    const [loadingEmails, setLoadingEmails] = useState(true); // Indicates if initial emails are being loaded
  
    const emailCategories = [
      "General Email",
      "Policy Emails",
      "Cooperative Emails",
      "Agent Signup Emails",
      "Broker Signup Emails",
      "Staff Email",
      "Marketing Emails",
    ];
  
    useEffect(() => {
      fetchEmails();
    }, []);
  
    // Groups emails by category for display in the table
    const groupedEmails = useMemo(() => {
      const groups = {};
      emailCategories.forEach(category => {
        groups[category] = []; // Initialize all categories, even if empty
      });
      allEmails.forEach(email => {
        if (groups[email.category]) {
          groups[email.category].push(email);
        } else {
          // Handle cases where an email might have a category not in your predefined list
          if (!groups['Other']) {
            groups['Other'] = [];
          }
          groups['Other'].push(email);
        }
      });
      return groups;
    }, [allEmails, emailCategories]);
  
    const fetchEmails = async () => {
      setLoadingEmails(true);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error("Authentication token not found. Please log in.");
        setLoadingEmails(false);
        // You might want to redirect to login or show a user-facing error message here
        return;
      }
  
      try {
        const response = await axios.get(`${API_BASE_URL}/emails`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setAllEmails(response.data);
      } catch (error) {
        console.error("Error fetching emails:", error);
        // Display error to user
      } finally {
        setLoadingEmails(false);
      }
    };
  
    // Resets form states and toggles back to viewing main table
    const handleCancelAndGoBack = () => {
      setIsAddingEmail(false);
      setIsEditingCategory(false);
      setCurrentEmailInput('');
      setEmailsInCurrentBatch([]);
      setSelectedCategoryForNew('General Email');
      setEditingCategoryName('');
      setInputError('');
      fetchEmails(); // Re-fetch to ensure the table is up-to-date
    };
  
    const addEmailToBatch = () => {
      const trimmedEmail = currentEmailInput.trim();
      if (!trimmedEmail) {
        setInputError('Email address cannot be empty.');
        return;
      }
  
      if (!isValidEmail(trimmedEmail)) {
        setInputError('Please enter a valid email address.');
        return;
      }
  
      if (emailsInCurrentBatch.includes(trimmedEmail)) {
        setInputError('Email already added to the list.');
        return;
      }
  
      // Check against all existing emails (for uniqueness across all categories, not just current batch)
      // This is important because the backend also has a unique constraint.
      if (allEmails.some(email => email.email_address === trimmedEmail)) {
        setInputError('This email address already exists in another category or in this one.');
        return;
      }
  
      setEmailsInCurrentBatch([...emailsInCurrentBatch, trimmedEmail]);
      setCurrentEmailInput('');
      setInputError(''); // Clear error on successful add
    };
  
    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addEmailToBatch();
      }
    };
  
    const removeEmailFromBatch = (emailToRemove) => {
      setEmailsInCurrentBatch(emailsInCurrentBatch.filter((email) => email !== emailToRemove));
    };
  
    const handleSaveNewEmailsBatch = async (e) => {
      e.preventDefault();
      if (emailsInCurrentBatch.length === 0) {
        setInputError('Please add at least one email before saving.');
        return;
      }
  
      setIsSaving(true);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error("Authentication token not found. Cannot save emails.");
        setIsSaving(false);
        setInputError('Authentication failed. Please log in.');
        return;
      }
  
      try {
        await axios.post(`${API_BASE_URL}/emails/batch`, {
          emails: emailsInCurrentBatch,
          category: selectedCategoryForNew,
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        // Instead of appending, re-fetch to ensure data consistency after a batch save
        handleCancelAndGoBack(); // This also triggers fetchEmails
      } catch (error) {
        console.error("Error saving new emails:", error);
        setInputError(`Failed to save emails: ${error.response?.data?.message || error.message}`);
      } finally {
        setIsSaving(false);
      }
    };
  
    const handleEditCategory = (categoryName) => {
      setIsEditingCategory(true);
      setIsAddingEmail(false); // Ensure "add" mode is off
      setEditingCategoryName(categoryName);
      // Populate the batch with existing emails for this category
      const currentCategoryEmails = groupedEmails[categoryName]?.map(email => email.email_address) || [];
      setEmailsInCurrentBatch(currentCategoryEmails);
      setCurrentEmailInput('');
      setInputError('');
    };
  
    const handleSaveCategoryChanges = async (e) => {
      e.preventDefault();
      setIsSaving(true);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error("Authentication token not found. Cannot save category changes.");
        setIsSaving(false);
        setInputError('Authentication failed. Please log in.');
        return;
      }
  
      try {
        // Send the current list of emails (emailsInCurrentBatch) for the editingCategoryName
        // This endpoint needs to be a PUT/PATCH that handles updates for a specific category
        // Important: You'll need to implement this /emails/category/{categoryName} endpoint in Laravel
        await axios.put(`${API_BASE_URL}/emails/category/${editingCategoryName}`, {
          emails: emailsInCurrentBatch, // The desired state of emails for this category
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        handleCancelAndGoBack(); // Reset and re-fetch after successful save
      } catch (error) {
        console.error("Error saving category changes:", error);
        setInputError(`Failed to save category changes: ${error.response?.data?.message || error.message}`);
      } finally {
        setIsSaving(false);
      }
    };
  
  
    const handleDeleteEmail = async (emailId) => {
      // Replaced window.confirm with a simpler alert for this demo as per instructions
      // For production, use a custom modal for confirmation.
      if (!window.confirm("Are you sure you want to delete this email?")) {
        return;
      }
  
      const token = localStorage.getItem('token');
      if (!token) {
        console.error("Authentication token not found. Cannot delete email.");
        // Show error to user
        return;
      }
  
      try {
        await axios.delete(`${API_BASE_URL}/emails/${emailId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setAllEmails(allEmails.filter(email => email.id !== emailId)); // Update local state directly for immediate feedback
      } catch (error) {
        console.error("Error deleting email:", error);
        // Show error to user
      }
    };
  
    return (
      <DashboardLayout>
        <div className="container-xxl flex-grow-1 container-p-y">
          <div className="row gx-6">
            <SidebarNavigation />
            <div className="col-12 col-lg-8 pt-6 pt-lg-0">
              <div className="card mb-6">
                <div className="card-body">
                  {/* Displaying all emails, grouped by category */}
                  {!isAddingEmail && !isEditingCategory && (
                    <>
                      <div className="d-flex justify-content-between mb-4">
                        <h5 className="card-title">Email Settings</h5>
                        <button className="btn btn-primary" onClick={() => setIsAddingEmail(true)}>
                          Add New Email
                        </button>
                      </div>
                      <div className="table-responsive border rounded-4">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Category</th>
                              <th>Email Address</th>
                              <th className="text-center">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {loadingEmails ? (
                              <tr>
                                <td colSpan="3" className="text-center">Loading emails...</td>
                              </tr>
                            ) : (
                              // Iterate through grouped categories
                              Object.entries(groupedEmails).map(([category, emailsInGroup]) => (
                                <React.Fragment key={category}>
                                  {emailsInGroup.length > 0 && ( // Only show category header if there are emails
                                    <tr>
                                      <td colSpan="2" className="fw-bold bg-light">
                                        {category}
                                        <button
                                          className="btn btn-sm btn-outline-primary ms-3"
                                          onClick={() => handleEditCategory(category)}
                                        >
                                          Edit
                                        </button>
                                      </td>
                                      <td className="bg-light"></td> {/* Empty cell for alignment */}
                                    </tr>
                                  )}
                                  {emailsInGroup.length > 0 ? (
                                    emailsInGroup.map((email) => (
                                      <tr key={email.id}>
                                        <td></td> {/* Empty cell for category column */}
                                        <td>{email.email_address}</td>
                                        <td className="actions-btns text-center">
                                          <button
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => handleDeleteEmail(email.id)}
                                          >
                                            Delete
                                          </button>
                                        </td>
                                      </tr>
                                    ))
                                  ) : (
                                    // Show a row for empty categories, if you wish, or skip this block
                                    // <tr>
                                    //   <td></td>
                                    //   <td colSpan="2" className="text-muted">No emails in this category</td>
                                    // </tr>
                                    null
                                  )}
                                </React.Fragment>
                              ))
                            )}
                            {!loadingEmails && allEmails.length === 0 && (
                              <tr>
                                <td colSpan="3" className="text-center">No emails found</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
  
                  {/* Form for Adding New Emails */}
                  {isAddingEmail && (
                    <>
                      <div className="d-flex justify-content-between mb-4">
                        <h5 className="card-title">Add New Email</h5>
                        <button className="btn btn-outline-secondary" onClick={handleCancelAndGoBack}>
                          View All Emails
                        </button>
                      </div>
                      <form onSubmit={handleSaveNewEmailsBatch} className="add-email-form">
                        <h6 className="section-title mb-4">Add Multiple Emails</h6>
                        <div className="form-group mb-3">
                          <label htmlFor="emailInput">Enter Email Address (Press Enter or blur to add)</label>
                          <input
                            type="email"
                            className="form-control"
                            id="emailInput"
                            value={currentEmailInput}
                            onChange={(e) => setCurrentEmailInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            onBlur={addEmailToBatch}
                            placeholder="e.g., example@domain.com"
                          />
                          {inputError && (
                            <small className="text-danger mt-1 d-block">{inputError}</small>
                          )}
                        </div>
  
                        {emailsInCurrentBatch.length > 0 && (
                          <div className="mb-4">
                            <h6 className="mb-2">Emails to Add:</h6>
                            <div className="d-flex flex-wrap gap-2">
                              {emailsInCurrentBatch.map((email, index) => (
                                <span
                                  key={index}
                                  className="badge bg-primary text-white p-2 d-flex align-items-center rounded-pill"
                                  style={{ fontSize: '0.9em' }}
                                >
                                  {email}
                                  <button
                                    type="button"
                                    className="btn-close btn-close-white ms-2"
                                    aria-label="Remove"
                                    onClick={() => removeEmailFromBatch(email)}
                                  ></button>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
  
                        <div className="form-group mb-6">
                          <label htmlFor="category">Category</label>
                          <select
                            className="form-control"
                            id="category"
                            value={selectedCategoryForNew}
                            onChange={(e) => setSelectedCategoryForNew(e.target.value)}
                            required
                          >
                            {emailCategories.map((category) => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                        </div>
  
                        <div className="text-end">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isSaving || emailsInCurrentBatch.length === 0}
                            style={{ opacity: (isSaving || emailsInCurrentBatch.length === 0) ? 0.6 : 1 }}
                          >
                            {isSaving ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Saving...
                              </>
                            ) : (
                              "Save All Emails"
                            )}
                          </button>
                        </div>
                      </form>
                    </>
                  )}
  
                  {/* Form for Editing Existing Category Emails */}
                  {isEditingCategory && (
                    <>
                      <div className="d-flex justify-content-between mb-4">
                        <h5 className="card-title">Edit {editingCategoryName} Emails</h5>
                        <button className="btn btn-outline-secondary" onClick={handleCancelAndGoBack}>
                          View All Emails
                        </button>
                      </div>
                      <form onSubmit={handleSaveCategoryChanges} className="add-email-form">
                        <h6 className="section-title mb-4">Manage Emails for {editingCategoryName}</h6>
                        <div className="form-group mb-3">
                          <label htmlFor="emailInput">Add/Remove Email Address (Press Enter or blur to add)</label>
                          <input
                            type="email"
                            className="form-control"
                            id="emailInput"
                            value={currentEmailInput}
                            onChange={(e) => setCurrentEmailInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            onBlur={addEmailToBatch}
                            placeholder="e.g., example@domain.com"
                          />
                          {inputError && (
                            <small className="text-danger mt-1 d-block">{inputError}</small>
                          )}
                        </div>
  
                        {emailsInCurrentBatch.length > 0 && (
                          <div className="mb-4">
                            <h6 className="mb-2">Current Emails in {editingCategoryName}:</h6>
                            <div className="d-flex flex-wrap gap-2">
                              {emailsInCurrentBatch.map((email, index) => (
                                <span
                                  key={index}
                                  className="badge bg-primary text-white p-2 d-flex align-items-center rounded-pill"
                                  style={{ fontSize: '0.9em' }}
                                >
                                  {email}
                                  <button
                                    type="button"
                                    className="btn-close btn-close-white ms-2"
                                    aria-label="Remove"
                                    onClick={() => removeEmailFromBatch(email)}
                                  ></button>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
  
                        <div className="text-end">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isSaving} // Don't disable if batch is empty for edit, as it might mean removing all
                            style={{ opacity: isSaving ? 0.6 : 1 }}
                          >
                            {isSaving ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Saving Changes...
                              </>
                            ) : (
                              "Save Category Changes"
                            )}
                          </button>
                        </div>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  };
  
  export default EmailSettings;
  