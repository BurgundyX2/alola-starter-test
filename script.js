// Teachable Machine 모델 주소: 기존에 학습한 모델을 그대로 사용합니다.
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/Py0EZttkj/";

const imageInput = document.getElementById("image-input");
const preview = document.getElementById("preview");
const previewWrap = document.getElementById("preview-wrap");
const analyzeButton = document.getElementById("analyze-button");
const statusText = document.getElementById("status");
const resultPanel = document.getElementById("result-panel");
const resultName = document.getElementById("result-name");
const resultImage = document.getElementById("result-image");
const resultType = document.getElementById("result-type");
const resultDescription = document.getElementById("result-description");
const predictionList = document.getElementById("prediction-list");
const topConfidence = document.getElementById("top-confidence");

const uploadMode = document.getElementById("upload-mode");
const cameraMode = document.getElementById("camera-mode");
const uploadSection = document.getElementById("upload-section");
const cameraSection = document.getElementById("camera-section");
const cameraVideo = document.getElementById("camera-video");
const cameraPlaceholder = document.getElementById("camera-placeholder");
const startCameraButton = document.getElementById("start-camera");
const capturePhotoButton = document.getElementById("capture-photo");
const stopCameraButton = document.getElementById("stop-camera");

let model = null;
let imageObjectUrl = null;
let cameraStream = null;
let currentImageReady = false;

const pokemonInfo = {
  "냐오불": {
    image: "images/litten.webp",
    type: "불꽃 타입",
    description: "씩씩하고 자기만의 매력이 뚜렷한 불꽃 타입의 친구와 닮았어요!"
  },
  "나몰빼미": {
    image: "images/rowlet.webp",
    type: "풀·비행 타입",
    description: "차분하고 사랑스러운 분위기를 가진 풀·비행 타입의 친구와 닮았어요!"
  },
  "누리공": {
    image: "images/popplio.webp",
    type: "물 타입",
    description: "밝고 다정하며 주변을 기분 좋게 만드는 물 타입의 친구와 닮았어요!"
  }
};

async function loadModel() {
  if (model) return model;
  statusText.textContent = "AI 모델을 불러오는 중이에요...";
  model = await tmImage.load(MODEL_URL + "model.json", MODEL_URL + "metadata.json");
  return model;
}

function setCurrentImage(src) {
  preview.onload = () => {
    previewWrap.hidden = false;
    analyzeButton.disabled = false;
    currentImageReady = true;
    resultPanel.hidden = true;
    statusText.textContent = "사진이 준비됐어요. AI 분석을 시작해 보세요!";
  };
  preview.onerror = () => {
    currentImageReady = false;
    analyzeButton.disabled = true;
    statusText.textContent = "사진을 불러오지 못했어요. 다른 이미지를 선택해 주세요.";
  };
  preview.src = src;
}

function clearCurrentImage() {
  currentImageReady = false;
  preview.onload = null;
  preview.onerror = null;
  preview.removeAttribute("src");
  previewWrap.hidden = true;
  analyzeButton.disabled = true;
  if (imageObjectUrl) {
    URL.revokeObjectURL(imageObjectUrl);
    imageObjectUrl = null;
  }
}

function setMode(mode) {
  const isUpload = mode === "upload";
  uploadMode.classList.toggle("active", isUpload);
  cameraMode.classList.toggle("active", !isUpload);
  uploadMode.setAttribute("aria-pressed", String(isUpload));
  cameraMode.setAttribute("aria-pressed", String(!isUpload));
  uploadSection.hidden = !isUpload;
  cameraSection.hidden = isUpload;
  if (isUpload) stopCamera();
  statusText.textContent = currentImageReady
    ? "사진이 준비됐어요. AI 분석을 시작해 보세요!"
    : (isUpload ? "사진을 업로드하거나 웹캠으로 촬영해 주세요." : "카메라를 켜고 사진을 촬영해 주세요.");
}

uploadMode.addEventListener("click", () => setMode("upload"));
cameraMode.addEventListener("click", () => setMode("camera"));

imageInput.addEventListener("change", () => {
  const file = imageInput.files && imageInput.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    statusText.textContent = "이미지 파일을 선택해 주세요.";
    imageInput.value = "";
    return;
  }
  if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
  imageObjectUrl = URL.createObjectURL(file);
  setCurrentImage(imageObjectUrl);
});

document.getElementById("change-image").addEventListener("click", () => {
  if (uploadSection.hidden) {
    clearCurrentImage();
    setMode("camera");
    statusText.textContent = "다시 촬영하거나 사진 업로드 탭을 선택해 주세요.";
  } else {
    imageInput.click();
  }
});

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    statusText.textContent = "이 브라우저에서는 웹캠을 사용할 수 없어요. 최신 브라우저와 HTTPS 연결을 확인해 주세요.";
    return;
  }
  try {
    stopCamera();
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });
    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play();
    cameraVideo.hidden = false;
    cameraPlaceholder.hidden = true;
    capturePhotoButton.disabled = false;
    stopCameraButton.disabled = false;
    startCameraButton.disabled = true;
    statusText.textContent = "카메라가 켜졌어요. 촬영 버튼을 눌러 주세요!";
  } catch (error) {
    console.error(error);
    statusText.textContent = "카메라를 시작하지 못했어요. 브라우저의 카메라 권한을 허용해 주세요.";
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
  cameraVideo.srcObject = null;
  cameraVideo.hidden = true;
  cameraPlaceholder.hidden = false;
  capturePhotoButton.disabled = true;
  stopCameraButton.disabled = true;
  startCameraButton.disabled = false;
}

startCameraButton.addEventListener("click", startCamera);
stopCameraButton.addEventListener("click", () => {
  stopCamera();
  statusText.textContent = "카메라를 껐어요.";
});

capturePhotoButton.addEventListener("click", () => {
  if (!cameraStream || !cameraVideo.videoWidth) {
    statusText.textContent = "카메라 화면이 준비될 때까지 잠시 기다려 주세요.";
    return;
  }
  const canvas = document.createElement("canvas");
  canvas.width = cameraVideo.videoWidth;
  canvas.height = cameraVideo.videoHeight;
  const context = canvas.getContext("2d");
  // 미리보기와 같은 방향으로 저장합니다.
  context.translate(canvas.width, 0);
  context.scale(-1, 1);
  context.drawImage(cameraVideo, 0, 0, canvas.width, canvas.height);
  setCurrentImage(canvas.toDataURL("image/jpeg", 0.92));
  stopCamera();
  statusText.textContent = "촬영 완료! 이제 AI 분석을 시작해 보세요.";
});

analyzeButton.addEventListener("click", async () => {
  if (!currentImageReady || !preview.complete || !preview.naturalWidth) {
    statusText.textContent = "먼저 사진을 업로드하거나 촬영해 주세요.";
    return;
  }
  analyzeButton.disabled = true;
  resultPanel.hidden = true;
  try {
    await loadModel();
    statusText.textContent = "사진을 분석하고 있어요...";
    const predictions = await model.predict(preview);
    predictions.sort((a, b) => b.probability - a.probability);
    const best = predictions[0];
    const info = pokemonInfo[best.className];
    if (!info) {
      throw new Error("모델 클래스 이름을 확인해 주세요. 현재 클래스: " +
        predictions.map(p => p.className).join(", "));
    }

    resultImage.src = info.image;
    resultImage.alt = best.className + " 인형 사진";
    resultType.textContent = info.type;
    resultName.textContent = best.className;
    resultDescription.textContent = info.description;
    topConfidence.textContent = `${(best.probability * 100).toFixed(1)}%`;

    predictionList.replaceChildren();
    predictions.forEach(prediction => {
      const percent = Math.max(0, Math.min(100, prediction.probability * 100));
      const row = document.createElement("div");
      row.className = "prediction-row";
      const label = document.createElement("div");
      label.className = "prediction-label";
      const name = document.createElement("span");
      name.textContent = prediction.className;
      const value = document.createElement("strong");
      value.textContent = `${percent.toFixed(1)}%`;
      const track = document.createElement("div");
      track.className = "bar-track";
      const fill = document.createElement("div");
      fill.className = "bar-fill";
      fill.style.width = `${percent}%`;
      label.append(name, value);
      track.append(fill);
      row.append(label, track);
      predictionList.append(row);
    });

    resultPanel.hidden = false;
    statusText.textContent = "분석이 완료됐어요!";
    resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    console.error(error);
    statusText.textContent = "분석 중 문제가 생겼어요. 인터넷 연결과 모델 주소를 확인해 주세요.";
    alert("AI 분석에 실패했어요.\n" + error.message);
  } finally {
    analyzeButton.disabled = !currentImageReady;
  }
});

document.getElementById("again-button").addEventListener("click", () => {
  resultPanel.hidden = true;
  imageInput.value = "";
  clearCurrentImage();
  stopCamera();
  setMode("upload");
  statusText.textContent = "사진을 업로드하거나 웹캠으로 촬영해 주세요.";
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("beforeunload", () => {
  if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
  stopCamera();
});
