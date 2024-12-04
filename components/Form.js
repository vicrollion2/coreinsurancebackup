import { useState } from 'react';

const Form = ({ formType }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [department, setDepartment] = useState('');
  const [phoneNo, setPhoneNo] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = {
      email,
      password,
      firstName,
      lastName,
      department,
      phoneNo,
    };
    console.log(formData);
    // Handle form submission logic (e.g., API call)
  };

  return (
    <form onSubmit={handleSubmit}>
      {formType === 'signup' && (
        <>
          <div className="form-floating mb-5">
            <input
              type="text"
              className="form-control"
              id="firstName"
              name="firstName"
              placeholder="Enter your first name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <label htmlFor="firstName">First Name</label>
          </div>

          <div className="form-floating mb-5">
            <input
              type="text"
              className="form-control"
              id="lastName"
              name="lastName"
              placeholder="Enter your last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            <label htmlFor="lastName">Last Name</label>
          </div>

          <div className="form-floating mb-5">
            <input
              type="text"
              className="form-control"
              id="department"
              name="department"
              placeholder="Enter your department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
            <label htmlFor="department">Department</label>
          </div>

          <div className="form-floating mb-5">
            <input
              type="text"
              className="form-control"
              id="phoneNo"
              name="phoneNo"
              placeholder="Enter your phone number"
              value={phoneNo}
              onChange={(e) => setPhoneNo(e.target.value)}
            />
            <label htmlFor="phoneNo">Phone Number</label>
          </div>
        </>
      )}

      <div className="form-floating mb-5">
        <input
          type="email"
          className="form-control"
          id="email"
          name="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
        />
        <label htmlFor="email">Email</label>
      </div>

      <div className="mb-5">
        <div className="form-password-toggle">
          <div className="input-group input-group-merge">
            <div className="form-floating">
              <input
                type="password"
                id="password"
                className="form-control"
                name="password"
                placeholder="&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;&#xb7;"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <label htmlFor="password">Password</label>
            </div>
          </div>
        </div>
      </div>

      {formType === 'login' && (
        <div className="mb-5 d-flex justify-content-between mt-5">
          <div className="form-check mt-2">
            <input className="form-check-input" type="checkbox" id="remember-me" />
            <label className="form-check-label" htmlFor="remember-me">Remember Me</label>
          </div>
          <a href="/auth/forgot-password" className="float-end mb-1 mt-2">Forgot Password?</a>
        </div>
      )}

      <button className="btn btn-primary d-grid w-100" type="submit">
        {formType === 'login' ? 'Sign in' : 'Create Account'}
      </button>
    </form>
  );
};

export default Form;
