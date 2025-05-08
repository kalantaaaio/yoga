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

// steps slider
if (window.innerWidth <= 991) {
  $(".steps_container").each(function (index) {
    const swiper = new Swiper($(this).find(".swiper")[0], {
      slidesPerView: "auto",
      breakpoints: {
        320: {
          centeredSlides: true,
          slidesPerView: 1,
          spaceBetween: 10,
        },
        480: {
          slidesPerView: "auto",
          centeredSlides: false,
          spaceBetween: 0,
        },
      },
    });
  });
}

//style-slider
$(".styles_container").each(function (index) {
  const swiper = new Swiper($(this).find(".swiper")[0], {
    slidesPerView: "auto",
    navigation: {
      nextEl: $(this).find(".s-button-next")[0],
      prevEl: $(this).find(".s-button-prev")[0],
      disabledClass: "is-disabled",
    },
    breakpoints: {
      320: {
        centeredSlides: true,
        slidesPerView: 1,
        spaceBetween: 10,
      },
      480: {
        slidesPerView: "auto",
        centeredSlides: false,
        spaceBetween: 0,
      },
    },
  });
});

const startSwiper = () => {
  //cta slider
  let swiperInstance;
  $(document).ready(function () {
    let swiperInstances = [];

    // Function to initialize Swiper
    function initializeSwipers() {
      $(".cta_container").each(function (index) {
        // Check if Swiper is already initialized for this container
        if ($(this).data("swiper-initialized")) {
          return; // Skip initialization if already done
        }

        // Choose the effect based on screen width
        const effectType = window.innerWidth > 991 ? "fade" : "slide";

        // Initialize Swiper
        const swiper = new Swiper($(this).find(".swiper")[0], {
          slidesPerView: 1,
          navigation: {
            nextEl: $(this).find(".s-button-next")[0],
            prevEl: $(this).find(".s-button-prev")[0],
            disabledClass: "is-disabled",
          },
          effect: effectType, // Set the effect dynamically
          fadeEffect: window.innerWidth > 991 ? { crossFade: true } : {}, // Optional for fade
          breakpoints: {
            320: {
              centeredSlides: true,
              slidesPerView: 1,
              spaceBetween: 10,
            },
            991: {
              centeredSlides: false,
              spaceBetween: 0,
            },
          },
        });

        // Save the swiper instance and mark as initialized
        swiperInstances.push(swiper);
        $(this).data("swiper-initialized", true);
      });
    }

    // Function to destroy Swiper instances
    function destroySwipers() {
      swiperInstances.forEach((swiper) => {
        if (swiper.destroy) {
          swiper.destroy(true, true);
        }
      });
      swiperInstances = [];
      $(".cta_container").removeData("swiper-initialized");
    }

    // Initialize Swiper on page load
    initializeSwipers();

    // Reinitialize Swipers on window resize
    $(window).on("resize", function () {
      destroySwipers();
      initializeSwipers();
    });
  });
};
if (window.innerWidth <= 767) {
  $(".junior_container").each(function (index) {
    const swiper = new Swiper($(this).find(".swiper")[0], {
      slidesPerView: "auto",
      breakpoints: {
        320: {
          centeredSlides: true,
          slidesPerView: 1,
          spaceBetween: 10,
        },
        480: {
          slidesPerView: "auto",
          centeredSlides: false,
          spaceBetween: 0,
        },
      },
    });
  });
}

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
      value: teacher.format?.join(" / "),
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

const renderSlide = (e, data) => {
  const div = document.createElement("div");
  div.className =
    "swiper-slide is--slider-photos card-30 swiper-slide-visible swiper-slide-fully-visible swiper-slide-active";
  const imageDOM = document.createElement("img");
  imageDOM.className = "u-absolute-full image";
  const typeDOM = document.createElement("div");
  typeDOM.className = "instructors_type";
  const linkDOM = document.createElement("a");
  linkDOM.className = "instructors_name is--white w-inline-block";
  if (!data) return;

  imageDOM.src = data.photo;
  imageDOM.srcset = "";
  linkDOM.innerHTML = `<h3 class="title-21">${data.name}</h3><svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 23 23" fill="none" class="icon-23"><path d="M16.9535 15.5899L16.9535 6.04733M16.9535 6.04733L7.41091 6.04733M16.9535 6.04733L6.04769 16.9531" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

  linkDOM.href = `/instructors/name?slug=${data.slug}`;

  data.type.forEach((type) => {
    const div = document.createElement("div");
    div.className = "instructors_plashka is--cta";
    div.textContent = type;
    typeDOM.append(div);
  });

  div.appendChild(imageDOM);
  div.appendChild(typeDOM);
  div.appendChild(linkDOM);
  e.appendChild(div);
};

var fetchTimes = async () => {
  try {
    const query = Object.keys(payload)
      .filter((e) => payload[e])
      .map((e) => `${e}=${payload[e]}`)
      .join("&");

    const res = await fetch(`${base}/api/api/teachers?limit=6&${query}`);
    const data = await res.json();
    teachers = data;
    const wrapper = document.getElementById("teachers");
    wrapper.innerHTML = "";
    data.forEach((teacher) => renderTeacherCard(teacher, wrapper));
  } catch (error) {
    console.error(error);
  }
};

const renderBeginners = (data) => {
  const wrapper = document.getElementById("beginner-teachers");
  wrapper.innerHTML = "";
  data.forEach((elem) => {
    const slide = document.createElement("div");
    slide.className = "swiper-slide is--slider-teachers";

    const linkTeacher = document.createElement("div");
    linkTeacher.className = "link-techer";

    const arrowImg = document.createElement("img");
    arrowImg.src =
      "https://cdn.prod.website-files.com/6745f0f94b723a80b4dce8d1/6761dae79bc60c471a648b61_akar-icons_arrow-left.svg";
    arrowImg.loading = "lazy";
    arrowImg.width = 24;
    arrowImg.height = 24;
    arrowImg.alt = "";
    arrowImg.className = "icon-24";

    linkTeacher.appendChild(arrowImg);

    const anchor = document.createElement("a");
    anchor.href = `/instructors/name?slug=${elem.slug}`;
    anchor.className = "slide_teacher w-inline-block";

    const teacherImg = document.createElement("img");
    teacherImg.src = elem.photo;
    teacherImg.alt = "teacher image";
    teacherImg.className = "techer_img";

    const slideSpace = document.createElement("div");
    slideSpace.className = "slide_space";

    const instructorsType = document.createElement("div");
    instructorsType.className = "instructors_type";

    const instructorsPlashka = document.createElement("div");
    instructorsPlashka.className = "instructors_plashka is--cta";
    instructorsPlashka.textContent = elem.type?.[0];

    instructorsType.appendChild(instructorsPlashka);

    const title = document.createElement("h3");
    title.className = "title-18";
    title.textContent = elem.name;

    slideSpace.appendChild(instructorsType);
    slideSpace.appendChild(title);

    anchor.appendChild(teacherImg);
    anchor.appendChild(slideSpace);

    slide.appendChild(linkTeacher);
    slide.appendChild(anchor);
    wrapper.appendChild(slide);
  });
};

const fetchCities = async () => {
  try {
    const res = await fetch(`${base}/api/api/teachers/cities`);
    const data = await res.json();
    const citySelect = document.querySelector(".city-select");
    citySelect.innerHTML = data
      .map((e) => `<option value="${e}">${e}</option>`)
      .join("\n");
    initMultiSelect($(".city-select"), "city");
  } catch (error) {
    console.error(error);
  }
};

window.addEventListener("load", async () => {
  await fetchTimes();
  fetchCities();
  try {
    const res = await fetch(`${base}/api/api/teachersMain`);
    const data = await res.json();
    const sliderWrapper = document.querySelector(
      ".swiper-wrapper.is--slider-photos",
    );
    data.slider.forEach((e) => renderSlide(sliderWrapper, e));
    renderBeginners(data.beginner);
  } catch (error) {
    console.error(error);
  }
  startSwiper();
});

const slider = document.querySelector(".slider-pc");
const slides = slider.querySelectorAll(".slider-pc_slide");
const totalSlides = slides.length;
console.log(totalSlides);
let activeIndex = 0;
let interval;

slides[activeIndex].style.display = "block";

// Function to start interval
function startAutoSlide() {
  clearInterval(interval); // Clear any existing interval
  interval = setInterval(() => {
    goNext(activeIndex + 1);
  }, 5000);
}

// Start auto slide initially
startAutoSlide();

slides.forEach((slide, index) => {
  const nextBtn = slide.querySelector(".next");
  const prevBtn = slide.querySelector(".prev");

  nextBtn.addEventListener("click", () => {
    console.log("click next");
    goNext(activeIndex + 1);
    startAutoSlide(); // Restart interval
  });

  prevBtn.addEventListener("click", () => {
    console.log("click prev");
    let nextIndex = activeIndex - 1;
    if (nextIndex < 0) nextIndex = totalSlides - 1;
    moveSlide(nextIndex, false);
    startAutoSlide(); // Restart interval
  });
});

function moveSlide(nextIndex, forwards) {
  slides.forEach((slide) => {
    slide.style.display = "none";
  });
  let prevItem = slides[activeIndex];
  let nextItem = slides[nextIndex];

  prevItem.style.display = "block";
  nextItem.style.display = "block";

  let tl = gsap.timeline({
    defaults: { duration: 1, ease: "power2.inOut" },
  });

  if (forwards) {
    tl.fromTo(
      nextItem,
      { clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" },
      { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, -30% 100%)" },
    );
    tl.fromTo(
      prevItem,
      { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
      { clipPath: "polygon(0% 0%, 0% 0%, -30% 100%, 0% 100%)" },
      "<",
    );
  } else {
    tl.fromTo(
      nextItem,
      { clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)" },
      { clipPath: "polygon(0% 0%, 100% 0%, 130% 100%, 0% 100%)" },
    );
    tl.fromTo(
      prevItem,
      { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
      { clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 130% 100%)" },
      "<",
    );
  }

  activeIndex = nextIndex;
}

function goNext(num) {
  let nextIndex = num;
  if (nextIndex >= totalSlides) nextIndex = 0;
  moveSlide(nextIndex, true);
}
