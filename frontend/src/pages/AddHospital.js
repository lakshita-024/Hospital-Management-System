import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AddHospital.css'; // Import CSS styles

function AddHospital() {
  const navigate = useNavigate();

  const [hospitalData, setHospitalData] = useState({
    name: '',
    location: '',
    capacity: '',
    address: '',
    contact: '',
    website: '',
    specializations: '',
    latitude: '',
    longitude: '',
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const validate = () => {
    const errs = {};
    if (!hospitalData.name.trim()) errs.name = 'Name is required';
    if (!hospitalData.location.trim()) errs.location = 'Location is required';
    if (!hospitalData.capacity) errs.capacity = 'Capacity is required';
    else if (isNaN(hospitalData.capacity) || hospitalData.capacity < 1)
      errs.capacity = 'Capacity must be a positive number';
    if (hospitalData.website && !/^https?:\/\/.+/.test(hospitalData.website))
      errs.website = 'Website must be a valid URL starting with http:// or https://';
    if (!hospitalData.latitude) errs.latitude = 'Latitude is required';
    else if (isNaN(hospitalData.latitude) || hospitalData.latitude < -90 || hospitalData.latitude > 90)
      errs.latitude = 'Latitude must be a number between -90 and 90';
    if (!hospitalData.longitude) errs.longitude = 'Longitude is required';
    else if (isNaN(hospitalData.longitude) || hospitalData.longitude < -180 || hospitalData.longitude > 180)
      errs.longitude = 'Longitude must be a number between -180 and 180';
    return errs;
  };

  const handleChange = (e) => {
    setHospitalData({ ...hospitalData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    const specializationsArray = hospitalData.specializations
      .split(',')
      .map((spec) => spec.trim())
      .filter(Boolean);

    const dataToSend = {
      ...hospitalData,
      capacity: Number(hospitalData.capacity),
      latitude: Number(hospitalData.latitude),
      longitude: Number(hospitalData.longitude),
      specializations: specializationsArray,
    };

    axios
      .post('http://localhost:5000/api/hospitals', dataToSend)
      .then(() => {
        navigate('/hospitals');
      })
      .catch(() => {
        setSubmitError('Failed to add hospital. Please check your inputs and try again.');
      });
  };

  return (
    <div className="form-container">
      <h2>Add New Hospital</h2>
      {submitError && <p className="error-message">{submitError}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Name:<br />
          <input name="name" value={hospitalData.name} onChange={handleChange} />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </label>
        <br />
        <label>
          Location:<br />
          <input name="location" value={hospitalData.location} onChange={handleChange} />
          {errors.location && <span className="error-message">{errors.location}</span>}
        </label>
        <br />
        <label>
          Capacity:<br />
          <input name="capacity" type="number" value={hospitalData.capacity} onChange={handleChange} />
          {errors.capacity && <span className="error-message">{errors.capacity}</span>}
        </label>
        <br />
        <label>
          Address:<br />
          <input name="address" value={hospitalData.address} onChange={handleChange} />
        </label>
        <br />
        <label>
          Contact:<br />
          <input name="contact" value={hospitalData.contact} onChange={handleChange} />
        </label>
        <br />
        <label>
          Website:<br />
          <input name="website" value={hospitalData.website} onChange={handleChange} />
          {errors.website && <span className="error-message">{errors.website}</span>}
        </label>
        <br />
        <label>
          Specializations (comma separated):<br />
          <input name="specializations" value={hospitalData.specializations} onChange={handleChange} />
        </label>
        <br />
        <label>
          Latitude:<br />
          <input name="latitude" type="number" step="any" value={hospitalData.latitude} onChange={handleChange} />
          {errors.latitude && <span className="error-message">{errors.latitude}</span>}
        </label>
        <br />
        <label>
          Longitude:<br />
          <input name="longitude" type="number" step="any" value={hospitalData.longitude} onChange={handleChange} />
          {errors.longitude && <span className="error-message">{errors.longitude}</span>}
        </label>
        <br /><br />
        <button type="submit">Add Hospital</button>
      </form>
    </div>
  );
}

export default AddHospital;
