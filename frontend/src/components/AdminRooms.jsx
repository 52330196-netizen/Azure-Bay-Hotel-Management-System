import { useState, useEffect } from "react";
import AdminCrud from "./AdminCrud";
import { adminRequest } from "./adminApi";

const imageFiles = Object.keys(
  import.meta.glob("../assets/*.webp")
).map((path) => ({
  value: path.split("/").pop(),
  label: path.split("/").pop()
}));

const roomTypeFields = [

  {
    name: "name",
    label: "Room Type Name",
    required: true,
    maxLength: 100
  },

  {
    name: "price",
    label: "Price per Night ($)",
    type: "number",
    min: 0,
    max: 99999999.99,
    step: 0.01,
    required: true
  },

  {
    name: "capacity",
    label: "Guest Capacity",
    type: "number",
    min: 1,
    required: true
  },

  {
    name: "size",
    label: "Room Size (m²)",
    type: "number",
    min: 1,
    required: true
  },

  {
    name: "bed_type",
    label: "Bed Type",
    required: true,
    maxLength: 100
  },

  {
    name: "image",
    label: "Room Image",
    type: "select",
    options: imageFiles,
    required: true
  },

  {
    name: "description",
    label: "Description",
    type: "textarea",
    required: true
  }

];

const roomTypeColumns = [

  { key: "type_id", label: "ID" },

  { key: "name", label: "Room Type" },

  {
    key: "price",
    label: "Price / Night",
    render: (item) =>
      `$${Number(item.price).toFixed(2)}`
  },

  { key: "capacity", label: "Capacity" },

  {
    key: "size",
    label: "Size",
    render: (item) => `${item.size} m²`
  },

  { key: "bed_type", label: "Bed Type" }

];

const roomTypeInitialForm = {
  name: "",
  price: "",
  capacity: "",
  size: "",
  bed_type: "",
  image: "",
  description: ""
};

const physicalRoomColumns = [

  { key: "room_id", label: "ID" },

  { key: "room_number", label: "Room Number" },

  { key: "room_type", label: "Room Type" },

  { key: "floor", label: "Floor" },

  {
    key: "status",
    label: "Status",
    render: (item) => (

      <span className={`admin-status ${item.status}`}>
        {item.status}
      </span>

    )
  }

];

function AdminRooms() {

  const [activeTab, setActiveTab] = useState("types");
  const [roomTypes, setRoomTypes] = useState([]);
  const [typesLoading, setTypesLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {

    if (activeTab !== "physical") return;

    let active = true;

    async function fetchRoomTypes() {

      setTypesLoading(true);
      setError("");

      try {

        const data = await adminRequest("/room-types");

        if (active) {
          setRoomTypes(data);
        }

      } catch (error) {

        if (active) {
          setError(error.message);
        }

      } finally {

        if (active) {
          setTypesLoading(false);
        }
      }
    }

    fetchRoomTypes();

    return () => {
      active = false;
    };

  }, [activeTab]);


  const physicalRoomFields = [

    {
      name: "room_number",
      label: "Room Number",
      required: true,
      maxLength: 10
    },

    {
      name: "type_id",
      label: "Room Type",
      type: "select",
      numeric: true,
      required: true,
      disableOnEdit: true,
      options: roomTypes.map((room) => ({
        value: room.type_id,
        label: room.name
      }))
    },

    {
      name: "floor",
      label: "Floor",
      type: "number",
      required: true
    },

    {
      name: "status",
      label: "Room Status",
      type: "select",
      required: true,
      options: [
        {
          value: "available",
          label: "Available"
        },
        {
          value: "maintenance",
          label: "Maintenance"
        }
      ]
    }

  ];


  return (

    <div>

      <div className="admin-page-heading">

        <h1>Manage Rooms</h1>

        <p>
          Manage room categories, prices and physical rooms.
        </p>

      </div>

      <div className="admin-tabs">

        <button
          className={activeTab === "types" ? "active" : ""}
          onClick={() => setActiveTab("types")}
        >
          Room Types
        </button>

        <button
          className={activeTab === "physical" ? "active" : ""}
          onClick={() => setActiveTab("physical")}
        >
          Physical Rooms
        </button>

      </div>

      {activeTab === "types" ? (

        <AdminCrud
          key="room-types"
          title="Room Types"
          endpoint="/room-types"
          idField="type_id"
          fields={roomTypeFields}
          columns={roomTypeColumns}
          initialForm={roomTypeInitialForm}
        />

      ) : error ? (

        <div className="admin-error">{error}</div>

      ) : typesLoading ? (

        <p>Loading room types...</p>

      ) : (

        <AdminCrud
          key="physical-rooms"
          title="Physical Rooms"
          endpoint="/rooms"
          idField="room_id"
          fields={physicalRoomFields}
          columns={physicalRoomColumns}
          initialForm={{
            room_number: "",
            type_id: "",
            floor: "",
            status: "available"
          }}
        />

      )}

    </div>
  );
}

export default AdminRooms;