const base = "https://way-for-pay-production.up.railway.app";
const divider1 = document.getElementById("divider-1");
const divider2 = document.getElementById("divider-2");

const days = ["Пн", "Вт", "Сд", "Чт", "Пт", "Сб", "Нд"];

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}:${remainingMinutes.toString().padStart(2, "0")}`;
}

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

window.addEventListener("load", () => {
  const searchParams = new URLSearchParams(window.location.search);
  const slug = searchParams.get("slug");

  fetch(`${base}/api/api/teachers/${slug}`, {
    method: "GET",
  })
    .then((response) => response.json())
    .then(({ teacher, avaliable }) => {
      if (!teacher) {
        window.location = "/404";
      }

      const nameDOM = document.getElementById("name");
      nameDOM.textContent = teacher.name;
      document.title = teacher.name;

      const cityDOM = document.getElementById("city");
      cityDOM.textContent = teacher.city;

      const expDOM = document.getElementById("exp");
      expDOM.textContent = teacher.exp;

      const lvlDOM = document.getElementById("lvl");
      lvlDOM.textContent = teacher.lvl.join(" / ");

      const aboutDOM = document.getElementById("about");
      aboutDOM.innerHTML = teacher.about;

      const avatarDOM = document.getElementById("avatar");
      avatarDOM.src = teacher.photo;

      const typeDOM = document.getElementById("teacher-type");
      typeDOM.innerHTML = "";
      teacher.type.forEach((e) => {
        const div = document.createElement("div");
        div.className = "instructors_plashka";
        div.textContent = e;
        typeDOM.append(div);
      });

      const instLink = teacher.instagram;
      if (instLink) {
        const instagramDOM = document.getElementById("instagram");
        if (instLink.startsWith("@") || !instLink.includes(".com")) {
          instagramDOM.setAttribute(
            "href",
            "https://www.instagram.com/" + instLink.slice(1),
          );
          instagramDOM.textContent = instLink;
        } else {
          instagramDOM.setAttribute("href", instLink);
          instagramDOM.textContent =
            "@" + instLink.split(".com/")?.[1]?.replace("/", "");
        }
      }

      const bookLink = document.getElementById("book");
      const bookLinkMobile = document.getElementById("book-mobile");

      bookLink.setAttribute("href", `/booking?id=${teacher._id}`);
      bookLinkMobile.setAttribute("href", `/booking?id=${teacher._id}`);

      const format = [];

      const groupLeasons = avaliable.filter((e) => e.places > 1);
      if (teacher.format.includes("Індивідуальні")) {
        format.push("Індивідуальні");
      }
      const individualLeasons = avaliable.filter((e) => e.places === 1);
      if (teacher.format.includes("Групові")) {
        format.push("Групові");
      }

      const formatDOM = document.getElementById("format");
      formatDOM.textContent = format.join(" / ");

      const teacherDays = Array.from(new Set(groupLeasons.map((e) => e.day)));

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

      const groupTimes_ = groupLeasons
        .filter((e) => e.day < 5)
        .map(
          (e) => formatMinutes(e.timeFrom) + " - " + formatMinutes(e.timeTo),
        );
      const groupTimes = [...new Set(groupTimes_)];

      const groupTimesWeekend_ = groupLeasons
        .filter((e) => e.day >= 5)
        .map(
          (e) => formatMinutes(e.timeFrom) + " - " + formatMinutes(e.timeTo),
        );
      const groupTimesWeekend = [...new Set(groupTimesWeekend_)];

      const indTimes_ = individualLeasons
        .filter((e) => e.day < 5)
        .map(
          (e) => formatMinutes(e.timeFrom) + " - " + formatMinutes(e.timeTo),
        );
      const indTime = [...new Set(indTimes_)];

      const indTimesWeekend_ = individualLeasons
        .filter((e) => e.day >= 5)
        .map(
          (e) => formatMinutes(e.timeFrom) + " - " + formatMinutes(e.timeTo),
        );
      const indTimesWeekend = [...new Set(indTimesWeekend_)];

      if (groupLeasons.length === 0) {
        console.debug(teacher.group_schedule, groupLeasons);
        document.getElementById("group-block").style.display = "none";
        divider1.style.display = "none";
      }

      if (individualLeasons.length === 0) {
        document.getElementById("individual-block").style.display = "none";
        divider2.style.display = "none";
      }

      document.getElementById("group-time").textContent =
        teacher.group_schedule;
      if (groupPriceMax > 0) {
        document.getElementById("group-time-price").textContent =
          groupLeasonsPrice + " грн";
      }
      document.getElementById("ind-time").textContent =
        teacher.individual_schedule;
      if (individualPriceMax > 0) {
        document.getElementById("ind-time-price").textContent =
          individualLeasonsPrice + " грн";
      }
      const picturesDOM = document.getElementById("pictures");
      const pictures = teacher.pictures ?? [];
      picturesDOM.innerHTML = "";
      const maxY = pictures.reduce(
        (acc, curr) => (curr.y2 + 1 > acc ? curr.y2 + 1 : acc),
        1,
      );
      picturesDOM.style.aspectRatio = `3/${maxY}`;
      picturesDOM.style.gridTemplateColumns = "repeat(3,1fr)";
      picturesDOM.style.gridTemplateRows = `repeat(${maxY},1fr)`;

      pictures.forEach((elem) => {
        const img = document.createElement("div");
        img.className = "gallery_item";
        img.style.backgroundImage = `url(${elem.url})`;
        img.style.backgroundSize = "cover";
        img.style.backgroundPosition = "center";
        img.style.gridColumn = `${elem.x + 1} / ${elem.x2 + 2}`;
        img.style.gridRow = `${elem.y + 1} / ${elem.y2 + 2}`;
        picturesDOM.append(img);
      });
    });
});
