const selects = $(".custom-select");
const names = [];
document
  .querySelectorAll("select")
  .forEach((e) => names.push(e.getAttribute("id")));

let payload = {
  type: "",
  level: "",
  format: "",
  time: "",
  day: "",
  city: "",
};

function initMultiSelect($select, name) {
  $select.multipleSelect({
    selectAll: false,
    maxHeight: "auto",
    name: name,
    selectAllText: "Неважливо",
    onClose: function () {
      const name = $(this).attr("name");
      const filtered = this.data.filter((v) => v.selected);
      payload[name] = JSON.stringify(filtered.map((e) => e.value));
      fetchTimes();
    },
    onCheckAll: function () {
      document
        .querySelector(".ms-parent")
        .querySelector(".ms-choice")
        .querySelector("span").innerHTML = "Неважливо";
      console.log(
        "Selected values: " + $("#type").multipleSelect("getSelects"),
      );
    },
    onUncheckAll: function () {
      payload = {
        type: "",
        level: "",
        format: "",
        time: "",
        day: "",
        city: "",
      };
      fetchTimes();
    },
    formatAllSelected: function () {
      return "Неважливо";
    },
    formatCountSelected: function () {
      return;
    },
  });
}

$(function () {
  selects.each(function (index) {
    initMultiSelect($(this), names[index]);
  });
  $(".ms-select-all span").text("Неважливо");
});

const unselect = document.getElementById("unselect");
unselect.onclick = () => {
  $("select").each(function () {
    $(this).multipleSelect("uncheckAll");
  });
};

const base = "https://way-for-pay-production.up.railway.app";

function countHours(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  function getPluralForm(number, forms) {
    const absNumber = Math.abs(number);
    if (absNumber % 10 === 1 && absNumber % 100 !== 11) {
      return forms[0]; // Однина
    } else if (
      absNumber % 10 >= 2 &&
      absNumber % 10 <= 4 &&
      (absNumber % 100 < 10 || absNumber % 100 >= 20)
    ) {
      return forms[1]; // Кілька
    }
    return forms[2]; // Багато
  }

  let string = `${hours} ${getPluralForm(hours, ["година", "години", "годин"])}`;
  if (remainingMinutes > 0) {
    string += ` ${remainingMinutes} ${getPluralForm(remainingMinutes, ["хвилина", "хвилини", "хвилин"])}`;
  }
  return string;
}

let teachers = [];

function renderTeacherCard(teacher, wrapper) {
  const avaliable = teacher.avaliable;
  // Создаем элементы карточки
  const card = document.createElement("div");
  card.className = "instructors_card";

  const cardTop = document.createElement("div");
  cardTop.className = "instructors_card-top";

  const img = document.createElement("img");
  img.src = teacher.photo;
  img.loading = "lazy";
  img.width = 190;
  img.height = 200;
  img.alt = teacher.name;
  img.className = "instructors_img";

  const pcWrapper = document.createElement("div");
  pcWrapper.className = "pc-wrp";

  const nameWrapper = document.createElement("div");
  nameWrapper.className = "instructors_name";

  const name = document.createElement("h3");
  name.className = "title-21";
  name.textContent = teacher.name;

  // const typeWrapper = document.createElement('div');
  // typeWrapper.className = 'instructors_type';

  // teacher.types.forEach(type => {
  //   const typeBadge = document.createElement('div');
  //   typeBadge.className = 'instructors_plashka';
  //   typeBadge.textContent = type;
  //   typeWrapper.appendChild(typeBadge);
  // });

  const groupLeasons = avaliable.filter((e) => e.places > 1);
  const individualLeasons = avaliable.filter((e) => e.places === 1);

  let groupLeasonsPrices = groupLeasons?.map((e) => e.price);
  let individualLeasonsPrices = individualLeasons?.map((e) => e.price);
  if (groupLeasonsPrices.length === 0) {
    groupLeasonsPrices = [0];
  }
  if (individualLeasonsPrices.length === 0) {
    individualLeasonsPrices = [0];
  }
  const groupPriceMin = Math.min(...groupLeasonsPrices);
  const groupPriceMax = Math.max(...groupLeasonsPrices);
  const individualPriceMin = Math.min(...individualLeasonsPrices);
  const individualPriceMax = Math.max(...individualLeasonsPrices);

  let groupLeasonsPrice = "";
  let individualLeasonsPrice = "";

  if (groupPriceMin === groupPriceMax) {
    groupLeasonsPrice = groupPriceMin;
  } else {
    groupLeasonsPrice = `${groupPriceMin} - ${groupPriceMax}`;
  }

  if (individualPriceMin === individualPriceMax) {
    individualLeasonsPrice = individualPriceMin;
  } else {
    individualLeasonsPrice = `${individualPriceMin} - ${individualPriceMax}`;
  }

  const experienceWrapper = document.createElement("div");
  experienceWrapper.className = "instructors_expirience";

  const experienceItems = [
    {
      icon: "https://cdn.prod.website-files.com/6745f0f94b723a80b4dce8d1/675fff785c3f8629d9cb1189_lotus-icon.svg",
      label: "Досвід:",
      value: teacher.exp,
    },
    {
      icon: "https://cdn.prod.website-files.com/6745f0f94b723a80b4dce8d1/675fff7895f15f53742536f4_Level-icon.svg",
      label: "Рівень:",
      value: teacher.lvl.join(" / "),
    },
    {
      icon: "https://cdn.prod.website-files.com/6745f0f94b723a80b4dce8d1/675fff78341159b410ca7d21_user-icon.svg",
      label: "Формат занять:",
      value: teacher?.format?.join(" / "),
    },
  ];

  experienceItems.forEach((item) => {
    const experienceItem = document.createElement("div");
    experienceItem.className = "instructors_expirience-item";

    const icon = document.createElement("img");
    icon.src = item.icon;
    icon.loading = "lazy";
    icon.width = 20;
    icon.height = 20;
    icon.alt = "";
    icon.className = "icon-20";

    const label = document.createElement("div");
    label.className = "text-16 is--700 is---191919";
    label.textContent = item.label;

    const value = document.createElement("div");
    value.className = "text-16";
    value.textContent = item.value;

    experienceItem.appendChild(icon);
    experienceItem.appendChild(label);
    experienceItem.appendChild(value);
    experienceWrapper.appendChild(experienceItem);
  });

  const typeDOM = document.createElement("div");
  teacher.type.forEach((e) => {
    const div = document.createElement("div");
    div.className = "instructors_plashka";
    div.textContent = e;
    typeDOM.append(div);
  });
  typeDOM.className = "instructors_type";
  experienceWrapper.append(typeDOM);

  const cardCenter = document.createElement("div");
  cardCenter.className = "instructors_card-center";

  const about = document.createElement("p");
  about.className = "text-16 hide-mob";
  about.innerHTML = teacher.about;

  const priceWrapper = document.createElement("div");
  priceWrapper.className = "instructors_price";

  const priceItems = [];

  if (teacher.format.includes("Групові") && groupPriceMax > 0) {
    priceItems.push({ label: "Групові", value: `${groupLeasonsPrice} грн` });
  }
  if (teacher.format.includes("Індивідуальні") && individualPriceMax > 0) {
    priceItems.push({
      label: "Індивідуальні",
      value: `${individualLeasonsPrice} грн`,
    });
  }

  priceItems.forEach((price, index) => {
    const priceItem = document.createElement("div");
    priceItem.className = "text-16 is--700";
    priceItem.textContent = `${price.label} - ${price.value}`;

    const slash = document.createElement("div");
    slash.className = "text-16";
    slash.textContent = "/";

    priceWrapper.appendChild(priceItem);
    if (index !== priceItems.length - 1) {
      priceWrapper.appendChild(slash);
    }
  });

  const cardBottom = document.createElement("div");
  cardBottom.className = "instructors_card-bottom";

  const detailsBtn = document.createElement("a");
  detailsBtn.href = `/instructors/name?slug=${teacher.slug}`;
  detailsBtn.className = "btn-main w-inline-block";
  detailsBtn.innerHTML = "<div>Детальніше</div>";

  const bookBtn = document.createElement("a");
  bookBtn.href = `/booking?id=${teacher._id}`;
  bookBtn.className = "btn-main black w-inline-block";
  bookBtn.innerHTML = "<div>Забронювати</div>";

  cardBottom.appendChild(detailsBtn);
  cardBottom.appendChild(bookBtn);

  // Сборка всех частей карточки
  nameWrapper.appendChild(name);
  // nameWrapper.appendChild(typeWrapper);
  pcWrapper.appendChild(nameWrapper);
  pcWrapper.appendChild(experienceWrapper);

  cardTop.appendChild(img);
  cardTop.appendChild(pcWrapper);

  cardCenter.appendChild(about);
  cardCenter.appendChild(priceWrapper);

  card.appendChild(cardTop);
  card.appendChild(cardCenter);
  card.appendChild(cardBottom);

  // Добавляем карточку в DOM
  wrapper.appendChild(card);
}

const fetchCities = async () => {
  try {
    const res = await fetch(`${base}/api/api/teachers/cities`);
    const data = await res.json();
    const citySelect = document.querySelector(".city-select");
    citySelect.style.display = "block";
    citySelect.innerHTML = data
      .map((e) => `<option value="${e}">${e}</option>`)
      .join("\n");
    initMultiSelect($(".city-select"), "city");
  } catch (error) {
    console.error(error);
  }
};

var fetchTimes = async () => {
  try {
    const query = Object.keys(payload)
      .filter((e) => payload[e])
      .map((e) => `${e}=${payload[e]}`)
      .join("&");

    const res = await fetch(`${base}/api/api/teachers?${query}`);
    const data = await res.json();
    teachers = data;
    const wrapper = document.getElementById("teachers");
    wrapper.innerHTML = "";
    data.forEach((teacher) => renderTeacherCard(teacher, wrapper));
  } catch (error) {
    console.error(error);
  }
};

window.addEventListener("load", async () => {
  await fetchTimes();
  fetchCities();
});
