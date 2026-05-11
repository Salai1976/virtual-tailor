async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true
    });

    document.getElementById("video").srcObject = stream;
    window.onload = startCamera;

  } catch (err) {
    alert("Camera not working");
    console.error(err);

  }
}