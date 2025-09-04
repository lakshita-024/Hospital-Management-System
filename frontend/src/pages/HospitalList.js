import React, { useEffect, useState } from 'react';
import { getHospitals } from '../services/api';
import { Link } from 'react-router-dom';

function HospitalList() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getHospitals()
      .then(response => {
        setHospitals(response.data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch hospitals');
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading hospitals...</p>;
  if (error) return <p style={{color: 'red'}}>{error}</p>;

  return (
    <div>
      <h2>Hospitals</h2>
      <ul>
        {hospitals.map(hospital => (
          <li key={hospital._id || hospital.id}>
            <Link to={`/hospitals/${hospital._id || hospital.id}`}>
              {hospital.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default HospitalList;
