/**
 * Geolocation and Reverse Geocoding Utility Services
 */

/**
 * Perform reverse geocoding via OpenStreetMap Nominatim API
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<string>} Formatted street address or fallback string
 */
export async function reverseGeocode(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18`
    );
    if (!response.ok) throw new Error('Reverse geocoding failed');
    const data = await response.json();

    if (data && data.display_name) {
      // Simplify overly verbose address if necessary or use display_name
      const addressObj = data.address || {};
      const parts = [];

      if (addressObj.road || addressObj.pedestrian || addressObj.street) {
        parts.push(addressObj.road || addressObj.pedestrian || addressObj.street);
      }
      if (addressObj.suburb || addressObj.neighbourhood || addressObj.residential) {
        parts.push(addressObj.suburb || addressObj.neighbourhood || addressObj.residential);
      }
      if (addressObj.city || addressObj.town || addressObj.village || addressObj.county) {
        parts.push(addressObj.city || addressObj.town || addressObj.village || addressObj.county);
      }
      if (addressObj.postcode) {
        parts.push(addressObj.postcode);
      }

      if (parts.length > 0) {
        return parts.join(', ');
      }
      return data.display_name;
    }
  } catch (err) {
    console.warn('Reverse geocoding unavailable, using coordinates fallback:', err);
  }

  return `GPS Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
}

/**
 * Get device GPS location with high accuracy attempt & fallback
 * @returns {Promise<{lat: number, lng: number, address: string}>}
 */
export function getCurrentDeviceLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error('Geolocation is not supported by your browser.'));
    }

    const optionsHighAccuracy = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

    const optionsLowAccuracy = {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 60000
    };

    const handleSuccess = async (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      let address = '';
      try {
        address = await reverseGeocode(lat, lng);
      } catch (e) {
        address = `GPS Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
      }
      resolve({ lat, lng, address });
    };

    const handleError = (error) => {
      // If high accuracy failed or timed out, try low accuracy fallback
      if (error.code === error.TIMEOUT || error.code === error.POSITION_UNAVAILABLE) {
        navigator.geolocation.getCurrentPosition(
          handleSuccess,
          (finalErr) => {
            let msg = 'Could not fetch device location. Please select on map manually.';
            if (finalErr.code === finalErr.PERMISSION_DENIED) {
              msg = 'Location access denied. Please allow location permissions in your browser.';
            }
            reject(new Error(msg));
          },
          optionsLowAccuracy
        );
      } else {
        let msg = 'Could not fetch device location.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location access denied. Please allow location permissions in your browser.';
        }
        reject(new Error(msg));
      }
    };

    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, optionsHighAccuracy);
  });
}

/**
 * Calculate distance between two coordinates in kilometers using Haversine formula
 * @param {number} lat1 
 * @param {number} lon1 
 * @param {number} lat2 
 * @param {number} lon2 
 * @returns {number} distance in km
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
