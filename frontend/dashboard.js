async function loadData() {
  const res = await fetch("http://localhost:5000/admin/dashboard");
  const data = await res.json();

  document.getElementById("stats").innerHTML = `
    Total Orders: ${data.totalOrders} <br>
    Completed: ${data.completed} <br>
    Pending: ${data.pending}
  `;

  const rows = data.orders.map(order => `
    <tr>
      <td>${order.customer?.name}</td>
      <td>${order.garmentType}</td>
      <td>${order.status}</td>
    </tr>
  `).join("");

  document.getElementById("orders").innerHTML = rows;
}

loadData();
setInterval(loadData, 5000);