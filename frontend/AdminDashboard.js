import { useEffect, useState } from "react";

function AdminDashboard() {
  const [data, setData] = useState(null);

  const fetchData = () => {
    fetch("http://localhost:5000/admin/dashboard")
      .then(res => res.json())
      .then(data => setData(data));
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // auto refresh
    return () => clearInterval(interval);
  }, []);

  if (!data) return <h2>Loading...</h2>;

  return (
    <div>
      <h1>Admin Dashboard</h1>

      <p>Total Orders: {data.totalOrders}</p>
      <p>Completed: {data.completed}</p>
      <p>Pending: {data.pending}</p>

      <h2>Orders</h2>
      {data.orders.map(order => (
        <div key={order._id}>
          <p>{order.customer?.name} - {order.garmentType} - {order.status}</p>
        </div>
      ))}
    </div>
  );
}

export default AdminDashboard;