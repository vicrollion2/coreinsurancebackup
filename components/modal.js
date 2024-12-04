// components/Modal.js

import React from 'react';
import Link from 'next/link';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa'; // Using react-icons

const Modal = ({ isOpen, message, isSuccess, closeModal }) => {
  if (!isOpen) return null; // Don't render the modal if it is not open

  return (
    <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1" role="dialog" aria-labelledby="exampleModalLabel" aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content">
          <div className={`modal-header ${isSuccess ? 'bg-success' : 'bg-danger'}`}>
            <h5 className="modal-title text-white" id="exampleModalLabel">
              {isSuccess ? 'Success' : 'Error'}
            </h5>
            <button type="button" className="close text-white" onClick={closeModal} aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div className="modal-body text-center">
            <i
              className={`fa ${isSuccess ? 'fa-check-circle' : 'fa-times-circle'} fa-5x mb-3`}
              style={{ color: isSuccess ? '#28a745' : '#dc3545' }}
            ></i>
            <p>{message}</p>
          </div>
          <div className="modal-footer">
            {isSuccess ? (
              <Link href="/auth/login">
                <a className="btn btn-success w-100">Login</a>
              </Link>
            ) : (
              <button type="button" className="btn btn-danger w-100" onClick={closeModal}>
                Close
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
