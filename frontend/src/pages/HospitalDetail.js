import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

function HospitalDetail() {
  const { id } = useParams(); // get hospital id from URL
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/hospitals/${id}`)
      .then(response => {
        setHospital(response.data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch hospital data.');
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p>Loading hospital details...</p>;

  if (error) return <p>{error}</p>;

  if (!hospital) return <p>No hospital found.</p>;

  return (
    <div>
      <h2>{hospital.name}</h2>
      <p><strong>Location:</strong> {hospital.location}</p>
      <p><strong>Capacity:</strong> {hospital.capacity}</p>
      <p><strong>Address:</strong> {hospital.address}</p>
      <p><strong>Contact:</strong> {hospital.contact}</p>
      {hospital.website && (
        <p><strong>Website:</strong> <a href={hospital.website} target="_blank" rel="noreferrer">{hospital.website}</a></p>
      )}
      {hospital.specializations && hospital.specializations.length > 0 && (
        <div>
          <strong>Specializations:</strong>
          <ul>
            {hospital.specializations.map((spec, idx) => (
              <li key={idx}>{spec}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default HospitalDetail;
