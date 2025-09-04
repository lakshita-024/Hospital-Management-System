import React, { useEffect, useState } from 'react';
import axios from 'axios';

// Helper function: degrees to radians
function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

// Haversine formula to calculate distance in km between two geo points
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function NearestHospitals() {
  const [userLocation, setUserLocation] = useState(null);
  const [nearestHospitals, setNearestHospitals] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('User location obtained:', position.coords);
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (err) => {
        console.error('Geolocation error:', err);
        setError('Permission denied or unable to retrieve location');
        setLoading(false);
      }
    );
  }, []);

  useEffect(() => {
    if (!userLocation) return;

    axios.get('http://localhost:5000/api/hospitals')
      .then(response => {
        console.log('Fetched hospitals:', response.data);
        const hospitals = response.data;

        const hospitalsWithDistance = hospitals
          .map(hospital => {
            const hospLat = Number(hospital.latitude);
            const hospLon = Number(hospital.longitude);

            console.log(`Hospital: ${hospital.name}, Lat: ${hospLat}, Lon: ${hospLon}`);

            // Skip hospital if no valid coordinates
            if (
              isNaN(hospLat) ||
              isNaN(hospLon)
              // Optionally, comment out range checks if your data is uncertain:
              // || hospLat < -90 || hospLat > 90
              // || hospLon < -180 || hospLon > 180
            ) {
              console.warn(`Skipping hospital with invalid coords: ${hospital.name}`);
              return null;
            }
            const distance = getDistanceFromLatLonInKm(
              userLocation.latitude,
              userLocation.longitude,
              hospLat,
              hospLon
            );
            return { ...hospital, distance };
          })
          .filter(Boolean); // remove nulls

        hospitalsWithDistance.sort((a, b) => a.distance - b.distance);

        console.log('Hospitals with distance:', hospitalsWithDistance);

        if (hospitalsWithDistance.length === 0) {
          setError('No hospitals found with valid coordinates');
        } else {
          setNearestHospitals(hospitalsWithDistance.slice(0, 5));
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching hospitals:', error);
        setError('Failed to fetch hospitals from server');
        setLoading(false);
      });
  }, [userLocation]);

  if (loading) return <p>Loading nearest hospitals...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!nearestHospitals.length) return <p>No hospitals found.</p>;

  return (
    <div>
      <h3>Nearest Hospitals</h3>
      <ul>
        {nearestHospitals.map(hospital => (
          <li key={hospital._id}>
            <strong>{hospital.name}</strong> - {hospital.location} - {hospital.distance.toFixed(2)} km away
          </li>
        ))}
      </ul>
    </div>
  );
}

export default NearestHospitals;
