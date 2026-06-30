const form = document.querySelector("#preferenceForm");
const summaryOutput = document.querySelector("#summaryOutput");
const copyMessage = document.querySelector("#copyMessage");

const cosSection = document.querySelector("#cosSection");
const realLifeSection = document.querySelector("#realLifeSection");
const groupDetailsWrap = document.querySelector("#groupDetailsWrap");
const otherStyleWrap = document.querySelector("#otherStyleWrap");
const otherExpressionWrap = document.querySelector("#otherExpressionWrap");
const otherMoodWrap = document.querySelector("#otherMoodWrap");

const otherStyleCheck = document.querySelector("#otherStyleCheck");
const otherExpressionCheck = document.querySelector("#otherExpressionCheck");
const otherMoodCheck = document.querySelector("#otherMoodCheck");

const generateButton = document.querySelector("#generateButton");
const copyButton = document.querySelector("#copyButton");
const resetButton = document.querySelector("#resetButton");

const emptySummaryText = "填写完成后，点击“生成偏好表”，这里会出现可复制的拍摄偏好内容。";

function getSelectedValue(name) {
  const selectedInput = document.querySelector('input[name="' + name + '"]:checked');
  return selectedInput ? selectedInput.value : "未填写";
}

function getTextValue(id) {
  const field = document.querySelector("#" + id);
  return field && field.value.trim() ? field.value.trim() : "未填写";
}

function getCheckedValues(name) {
  const checkedInputs = document.querySelectorAll('input[name="' + name + '"]:checked');
  return Array.from(checkedInputs).map(function(input) {
    return input.value;
  });
}

function formatCheckedValues(name) {
  const values = getCheckedValues(name);
  return values.length > 0 ? values.join("、") : "未填写";
}

function showElement(element, shouldShow) {
  element.classList.toggle("is-hidden", !shouldShow);
}

function toggleConditionalSections() {
  const shootType = getSelectedValue("shootType");
  const peopleType = getSelectedValue("peopleType");

  // 根据前面的选择显示对应问题：Cos、三次元、多人、其他说明。
  showElement(cosSection, shootType === "Cos 类");
  showElement(realLifeSection, shootType === "三次元类");
  showElement(groupDetailsWrap, peopleType === "多人");
  showElement(otherStyleWrap, shootType === "三次元类" && otherStyleCheck.checked);
  showElement(otherExpressionWrap, otherExpressionCheck.checked);
  showElement(otherMoodWrap, otherMoodCheck.checked);
}

function buildSummary() {
  const shootType = getSelectedValue("shootType");
  const peopleType = getSelectedValue("peopleType");
  const realLifeStyles = getCheckedValues("realStyle");
  const expressionPreferences = getCheckedValues("expressionPreference");
  const finalMoods = getCheckedValues("finalMood");

  const summaryLines = [
    "【JIAOTANG 拍摄偏好表】",
    "",
    "拍摄类型：" + shootType,
    "拍摄人数：" + peopleType
  ];

  if (peopleType === "多人") {
    summaryLines.push("多人说明：" + getTextValue("groupDetails"));
  }

  if (shootType === "Cos 类") {
    summaryLines.push("Cos 作品 / 角色：" + getTextValue("cosWork"));
  }

  summaryLines.push("策划方式：" + getSelectedValue("planningType"));

  if (shootType === "三次元类") {
    summaryLines.push("三次元风格偏好：" + (realLifeStyles.length > 0 ? realLifeStyles.join("、") : "未填写"));

    if (realLifeStyles.includes("其他")) {
      summaryLines.push("其他风格说明：" + getTextValue("otherStyleText"));
    }
  }

  summaryLines.push("参考图 / 灵感：" + getTextValue("inspiration"));
  summaryLines.push("其他注意事项：" + getTextValue("notes"));
  summaryLines.push("避雷事项 / 拍摄提醒：" + getTextValue("shootingReminder"));
  summaryLines.push("道具准备方式：" + getSelectedValue("propPlan"));
  summaryLines.push("自备 / 希望出现的道具：" + getTextValue("propDetails"));
  summaryLines.push("镜头前状态：" + getSelectedValue("cameraState"));
  summaryLines.push("表情偏好：" + (expressionPreferences.length > 0 ? expressionPreferences.join("、") : "未填写"));

  if (expressionPreferences.includes("其他")) {
    summaryLines.push("其他表情说明：" + getTextValue("otherExpressionText"));
  }

  summaryLines.push("肢体与动作接受度：" + getSelectedValue("movementComfort"));
  summaryLines.push("不想做或不能做的动作：" + getTextValue("movementLimits"));
  summaryLines.push("约拍经验：" + getSelectedValue("shootingExperience"));
  summaryLines.push("成片氛围偏好：" + (finalMoods.length > 0 ? finalMoods.join("、") : "未填写"));

  if (finalMoods.includes("其他")) {
    summaryLines.push("其他成片氛围说明：" + getTextValue("otherMoodText"));
  }

  return summaryLines.join("\n");
}

function generateSummary() {
  summaryOutput.textContent = buildSummary();
  copyMessage.textContent = "偏好表已生成，点击复制后请发送给摄影师。";
}

function copyWithTextarea(text) {
  const temporaryTextarea = document.createElement("textarea");
  temporaryTextarea.value = text;
  temporaryTextarea.setAttribute("readonly", "readonly");
  temporaryTextarea.style.position = "fixed";
  temporaryTextarea.style.top = "0";
  temporaryTextarea.style.left = "0";
  temporaryTextarea.style.width = "1px";
  temporaryTextarea.style.height = "1px";
  temporaryTextarea.style.opacity = "0";

  document.body.appendChild(temporaryTextarea);
  temporaryTextarea.focus();
  temporaryTextarea.select();
  const didCopy = document.execCommand("copy");
  document.body.removeChild(temporaryTextarea);
  return didCopy;
}

async function copySummary() {
  if (summaryOutput.textContent.trim() === emptySummaryText) {
    generateSummary();
  }

  const summaryText = summaryOutput.textContent;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(summaryText);
    } else if (!copyWithTextarea(summaryText)) {
      throw new Error("备用复制方式失败");
    }

    copyMessage.textContent = "已复制到剪贴板，请发送给摄影师。";
  } catch (error) {
    copyWithTextarea(summaryText);
    copyMessage.textContent = "如果没有自动复制，请手动选中上方内容后复制。";
  }
}

function resetForm() {
  form.reset();
  summaryOutput.textContent = emptySummaryText;
  copyMessage.textContent = "";
  toggleConditionalSections();
}

form.addEventListener("change", toggleConditionalSections);
generateButton.addEventListener("click", generateSummary);
copyButton.addEventListener("click", copySummary);
resetButton.addEventListener("click", resetForm);

toggleConditionalSections();
