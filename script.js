// Teachable Machine에서 내보낸 모델 주소
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/Py0EZttkj/";

const imageInput = document.getElementById("image-input");
const preview = document.getElementById("preview");
const previewWrap = document.getElementById("preview-wrap");
const analyzeButton = document.getElementById("analyze-button");
const statusText = document.getElementById("status");
const resultPanel = document.getElementById("result-panel");
const resultName = document.getElementById("result-name");
const resultEmoji = document.getElementById("result-emoji");
const resultDescription = document.getElementById("result-description");
const predictionList = document.getElementById("prediction-list");
const topConfidence = document.getElementById("top-confidence");

let model = null;
let imageObjectUrl = null;

const pokemonInfo = {
  "냐오불": {
    emoji: "🔥",
    description: "씩씩하고 자기만의 매력이 뚜렷한 불꽃 타입의 친구와 닮았어요!"
  },
  "나몰빼미": {
    emoji: "🍃",
    description: "차분하고 사랑스러운 분위기를 가진 풀·비행 타입의 친구와 닮았어요!"
  },
  "누리공": {
    emoji: "🫧",
    description: "밝고 다정하며 주변을 기분 좋게 만드는 물 타입의 친구와 닮았어요!"
  }
};

// 모델은 처음 분석할 때 한 번만 불러옵니다.
async function loadModel() {
  if (model) return model;
  statusText.textContent = "AI 모델을 불러오는 중이에요...";
  const modelURL = MODEL_URL + "model.json";
  const metadataURL = MODEL_URL + "metadata.json";
  model = await tmImage.load(modelURL, metadataURL);
  return model;
}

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
  preview.src = imageObjectUrl;
  previewWrap.hidden = false;
  analyzeButton.disabled = false;
  resultPanel.hidden = true;
  statusText.textContent = "사진이 준비됐어요. AI 분석을 시작해 보세요!";
});

document.getElementById("change-image").addEventListener("click", () => {
  imageInput.click();
});

analyzeButton.addEventListener("click", async () => {
  if (!preview.src) {
    statusText.textContent = "먼저 사진을 선택해 주세요.";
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

    resultEmoji.textContent = info.emoji;
    resultName.textContent = best.className;
    resultDescription.textContent = info.description;
    topConfidence.textContent = `${(best.probability * 100).toFixed(1)}%`;

    predictionList.replaceChildren();
    predictions.forEach((prediction) => {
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
  } catch (error) {
    console.error(error);
    statusText.textContent = "분석 중 문제가 생겼어요. 인터넷 연결과 모델 주소를 확인해 주세요.";
    alert("AI 분석에 실패했어요.\n" + error.message);
  } finally {
    analyzeButton.disabled = false;
  }
});

document.getElementById("again-button").addEventListener("click", () => {
  resultPanel.hidden = true;
  imageInput.value = "";
  preview.removeAttribute("src");
  previewWrap.hidden = true;
  analyzeButton.disabled = true;
  statusText.textContent = "사진을 다시 선택해 주세요.";
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("beforeunload", () => {
  if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
});
