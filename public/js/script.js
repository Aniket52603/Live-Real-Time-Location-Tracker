const socket = io();

const map = L.map('map').setView([0, 0], 2);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
}).addTo(map);

const markers = {};
let firstLocation = true;

if (navigator.geolocation) {
    navigator.geolocation.watchPosition(
        (position) => {
            const { latitude, longitude } = position.coords;

            if (firstLocation) {
                map.setView([latitude, longitude], 15);
                firstLocation = false;
            }

            socket.emit("send-location", { latitude, longitude });
        },
        (error) => {
            console.error("Geolocation error:", error);
        },
        {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
        }
    );
} else {
    alert("Geolocation is not supported by your browser.");
}

socket.on("existing-users", (users) => {
    for (let id in users) {
        const { latitude, longitude } = users[id];
        if (!markers[id]) {
            const marker = L.marker([latitude, longitude]).addTo(map);
            marker.bindPopup(`User: ${id}`);
            markers[id] = marker;
        }
    }
});

socket.on("receive-location", ({ id, latitude, longitude }) => {
    if (markers[id]) {
        markers[id].setLatLng([latitude, longitude]);
    } else {
        const marker = L.marker([latitude, longitude]).addTo(map);
        marker.bindPopup(`User: ${id}`);
        markers[id] = marker;
    }
});

socket.on("user-disconnected", ({ id }) => {
    if (markers[id]) {
        map.removeLayer(markers[id]);
        delete markers[id];
    }
});