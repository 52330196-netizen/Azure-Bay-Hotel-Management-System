import AdminCrud from "./AdminCrud";

const imageFiles = Object.keys(
  import.meta.glob("../assets/*.webp")
).map((path) => ({
  value: path.split("/").pop(),
  label: path.split("/").pop()
}));

const fields = [

  {
    name: "name",
    label: "Activity Name",
    required: true,
    maxLength: 100
  },

  {
    name: "price",
    label: "Price per Person ($)",
    type: "number",
    min: 0,
    max: 99999999.99,
    step: 0.01,
    required: true
  },

  {
    name: "duration",
    label: "Duration",
    placeholder: "Example: 60 Minutes",
    maxLength: 50,
    required: true
  },

  {
    name: "image",
    label: "Activity Image",
    type: "select",
    options: imageFiles,
    required: true
  },

  {
    name: "description",
    label: "Description",
    type: "textarea",
    required: true
  },

  {
    name: "is_active",
    label: "Activity Active",
    type: "checkbox"
  }

];

const columns = [

  { key: "activity_id", label: "ID" },

  { key: "name", label: "Activity" },

  {
    key: "price",
    label: "Price",
    render: (item) =>
      Number(item.price) === 0
        ? "Free"
        : `$${Number(item.price).toFixed(2)}`
  },

  { key: "duration", label: "Duration" },

  {
    key: "is_active",
    label: "Status",
    render: (item) => (

      <span
        className={`admin-status ${
          item.is_active ? "available" : "inactive"
        }`}
      >

        {item.is_active ? "Active" : "Inactive"}

      </span>

    )
  }

];

const initialForm = {
  name: "",
  price: "",
  duration: "",
  image: "",
  description: "",
  is_active: true
};

function AdminActivities() {

  return (

    <div>

      <div className="admin-page-heading">

        <h1>Manage Activities</h1>

        <p>
          Manage resort experiences, prices and availability.
        </p>

      </div>

      <AdminCrud
        title="Resort Activities"
        endpoint="/activities"
        idField="activity_id"
        fields={fields}
        columns={columns}
        initialForm={initialForm}
      />

    </div>
  );
}

export default AdminActivities;