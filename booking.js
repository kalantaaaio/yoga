const base = "https://way-for-pay-production.up.railway.app";
let places;

function getMinutesInDay(date) {
  return date.getHours() * 60 + date.getMinutes();
}

function isSameDay(date1, date2) {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

let firstRendered = false

const normalizeDate = (dateString) => {
  return dateString
    .split("-") // Разбиваем на массив [год, месяц, день]
    .map(part => String(Number(part))) // Преобразуем в число и обратно в строку (убирая 0)
    .join("-"); // Склеиваем обратно
};

function MinutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}:${remainingMinutes.toString().padStart(2, "0")}`;
}

function formatDate(date) {
  const day = String(date.getDate()).padStart(2, "0"); // Добавляем ведущий ноль
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Месяцы начинаются с 0
  const year = date.getFullYear();
  return `${month}-${day}-${year}`;
}

function formatDateV2(date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${year}-${month}-${day}`;
}

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

let month = new Date().getUTCMonth();
let year = new Date().getUTCFullYear();

let pickedDate = new Date();
const teacherId =
  new URLSearchParams(window.location.search).get("id") ??
  "676c11667ebb1f4b422a76cf";
let avaliable = [];
let timeSelected;
let prevButton;

window.addEventListener("load", () => {
  let toaster = new Toast({});

  const renderPrices = (avaliable) => {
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

    const spans = document.querySelectorAll("#prices span");
    console.log(spans, individualLeasonsPrice, groupLeasonsPrice);
    spans.forEach((e, i) => {
      if (i === 0) {
        e.textContent = individualLeasons.length > 0 ? `Індивідуальне заняття (${individualLeasonsPrice} грн)` : '';
      } else {
        e.textContent = groupLeasons.length > 0 ? `Групове заняття (${groupLeasonsPrice} грн)` : '';
      }
    });
    const radios = document.querySelectorAll('input[type="radio"]');
    radios.forEach((e, i) => {
    	console.debug(individualLeasons, groupLeasons)
			if (i === 0 && groupLeasons.length === 0) {
				e.style.display = 'none'
			}
      if (i !== 0 && individualLeasons.length === 0) {
				e.style.display = 'none'
			}
      e.addEventListener("change", () => {
        places = i === 0 ? 1 : 2;
        pickedDate = places > 1 ? new Date() : new Date(new Date().getTime() + 24 * 60 * 60 * 1000);
        fetchTimes();
      });
    });
  };

  const submitBtn = document.querySelector('[data-form="submit-btn"]');

  const $calendarMonth = document.querySelector(".js-calendar-month"),
    $calendar = document.querySelector(".js-calendar");
  $calendarMonth.classList.add("calendar-header");
  const $calendarHeaderWrapper = document.createElement("div");
  $calendarHeaderWrapper.classList.add("calendar-header-wrapper");
  $calendarMonth.after($calendarHeaderWrapper);
  $calendarHeaderWrapper.prepend($calendarMonth);

  const [b1, b2] = [
    document.createElement("button"),
    document.createElement("button"),
  ];
  b1.innerHTML = `<div class="calendar-header-button-left-icon" ></div>`;
  b2.innerHTML = `<div class="calendar-header-button-right-icon" ></div>`;
  const buttons = document.querySelector("#avaliable-times");
  const timeInput = document.querySelector('[name="plan"]');

  const renderButtons = (date, weekDay) => {
    buttons.innerHTML = "";

    const dayUTC = weekDayToUtc(weekDay);

    const avaliables = avaliable.filter((av) => {
      const dateAv = new Date(Date.parse(av.date));
			const [year, month, date_] = (av.date?.split('-') ?? ['0', '0', '0'])
      const [year2, month2, date_2] = date?.split('-')
      const day = date_.slice(0, 2)
      const day2 = date_2.slice(0, 2)
     
      console.debug(`${year}-${month}-${day} ${year2}-${month2}-${day2}`)
      const isSame =
        parseInt(day) === parseInt(day2) &&
        parseInt(month) === parseInt(month2) &&
        parseInt(year) === parseInt(year2);
      return av.day === dayUTC || (av.date && isSame);
    });
    prevButton = null;
    timeSelected = null;

    avaliables.forEach((elem) => {
      const button = document.createElement("button");
      button.classList.add("time");
      button.innerHTML = `${MinutesToTime(elem.timeFrom)} - ${MinutesToTime(
        elem.timeTo
      )}`;
      button.setAttribute("id", elem._id);
      button.disabled = false;

      button.onclick = () => {
        timeSelected = elem._id;

        if (prevButton) {
          prevButton.classList.remove("selected");
        }
        prevButton = button;
        button.classList.add("selected");

        document.querySelector(".next-btn").style.pointerEvents = "";
        document.querySelector(".next-btn").style.opacity = 1;
      };
      button.type = "button";
      if (timeSelected === elem._id) {
        button.classList.add("selected");
      }
			const filtered = elem.meets.filter(
        (me) => normalizeDate(me.date.slice(0, 10)) === normalizeDate(date.slice(0, 10))
      );
			
      if (
        (elem.meets.length > 0 &&
        filtered.length > 0 &&
        filtered.every((me) => me.clients.length >= elem.places))
			||
				(
					date && 
					elem.timeFrom < getMinutesInDay(new Date(Date.now() + 60 * 60 * 1000)) &&
					isSameDay(new Date(date), new Date())
				)
      ) {
        button.classList.add("disabled");
        button.disabled = true;
      }
      buttons.appendChild(button);
    });
  };

  const fetchTimes = () => {
    fetch(
      `${base}/api/api/avaliableMonth?teacherId=${teacherId}&month=${
        month ?? today.getMonth()
      }&places=${places ?? 2}`,
    )
      .then((res) => res.json())
      .then((data) => {
        avaliable = data;
        renderCalendar(new Date(pickedDate));
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const fetchTeacher = () => {
    fetch(`${base}/api/api/teachersId/${teacherId}`)
      .then((res) => res.json())
      .then((data) => {
        const name = document.getElementById("name");
        name.textContent = data.teacher.name;
        
        const isGroup = data.avaliable.some(a => a.places > 1)
        const isInd = data.avaliable.some(a => a.places === 1)
        
				if (!data.teacher.format.includes('Групові') || !isGroup) {
        	const groupRadio = document.getElementById('group-radio')
          groupRadio.style.display = 'none'
        }
        if (!data.teacher.format.includes('Індивідуальні') || !isInd) {
        	const indRadio = document.getElementById('ind-radio')
          indRadio.style.display = 'none'
        }
        renderPrices(data.avaliable);
        const pricesDom = document.getElementById('prices')
				pricesDom.style.display = 'flex'
        
      })
      .catch((err) => {
        console.log(err);
      });
  };

  fetchTimes();
  fetchTeacher();

  const weekDayToUtc = (day) => {
    let dayUTC = day - 1;
    if (dayUTC === -1) {
      dayUTC = 6;
    }
    return dayUTC;
  };

  const renderCalendar = (activeDate, month_, year_) => {
    const calendar = new CalendarBase.Calendar({
      siblingMonths: true,
      weekStart: true,
    });
  const today = new Date(
    (places > 1 ? new Date() : new Date(Date.now() + 24 * 60 * 60 * 1000)).getTime() 
    + 60 * 60 * 1000
  );

    $calendarMonth.innerHTML = months[month ?? today.getMonth()];

    const goBack = () => {
      console.log(month);

      month--;
      if (month < 0) {
        month = 11;
        year--;
      }
      fetchTimes();
      renderCalendar(activeDate);
    };
    const goForward = () => {
      month++;
      if (month > 11) {
        month = 0;
        year++;
      }
      fetchTimes();
      renderCalendar(activeDate);
    };

    b1.onclick = goBack;
    b2.onclick = goForward;
    $calendarHeaderWrapper.prepend(b1);
    $calendarHeaderWrapper.appendChild(b2);

    $calendar.innerHTML = `<li class="calendar-day -weekday">Mo</li>
  <li class="calendar-day -weekday">Tu</li>
  <li class="calendar-day -weekday">We</li>
  <li class="calendar-day -weekday">Th</li>
  <li class="calendar-day -weekday">Fr</li>
  <li class="calendar-day -weekday">Sa</li>
  <li class="calendar-day -weekday">Su</li>`;

    calendar
      .getCalendar(year ?? today.getFullYear(), month ?? today.getMonth())
      .forEach(function (date) {
        const div = document.createElement("li");
        if (date) {
          div.onclick = () => {
            const stringDate = `${date.year}-${date.month + 1}-${date.day}`;
            const d = new Date(stringDate);
            const prevDate = document.querySelector(".calendar-day.active");
            if (prevDate) {
              prevDate.classList.remove("active");
              document.querySelector(".next-btn").style.pointerEvents = "none";
              document.querySelector(".next-btn").style.opacity = 0.5;
            }
            div.classList.add("active");
            pickedDate = stringDate;
            renderButtons(stringDate, date.weekDay);
            // renderCalendar(d);
          };
          div.classList.add("calendar-day");
          if (date.siblingMonth) {
            div.classList.add("-sibling-month");
          }
          if (
            today.getUTCFullYear() > date.year ||
            (today.getMonth() > date.month &&
              today.getFullYear() === date.year) ||
            (today.getMonth() === date.month &&
              today.getDate() > date.day &&
              today.getFullYear() === date.year)
          ) {
            div.classList.add("disabled");
            div.onclick = null;
          }

          const dayUTC = weekDayToUtc(date.weekDay);

          const avaliableExists = avaliable.filter((av) => {
            const dateAv = new Date(av.date);
            const isSame =
              dateAv.getDate() === date.day &&
              dateAv.getMonth() === date.month &&
              dateAv.getFullYear() === date.year;
            return dayUTC === av.day || (av.date && isSame);
          });
          console.log(avaliableExists, date);

          const isPlaceAvaliable = avaliableExists.every((av) => {
            return av.meets.every((me) => me.clients.length >= av.places);
          });

          if (avaliableExists.length === 0 && isPlaceAvaliable) {
            div.classList.add("disabled");
            div.onclick = null;
          }

          if (
            activeDate &&
            activeDate.getDate() === date.day &&
            activeDate.getMonth() === date.month &&
            activeDate.getFullYear() === date.year
          ) {
            div.classList.add("active");
          }

          div.innerHTML = date.day;
        }
        $calendar.appendChild(div);
      });
  };

	document.querySelectorAll('.next-btn').forEach(e => {
		e.addEventListener('click', () => {
			console.debug(timeSelected, document.getElementById('step-2').style.display)
    	setTimeout(() => {
        if (!timeSelected && document.getElementById('step-2').style.display === 'block') {
            document.querySelector(".next-btn").style.pointerEvents = "none";
            document.querySelector(".next-btn").style.opacity = 0.5;
        }
			}, 0)
    })
	})

  const onSubmit = async () => {
  	if (!pickedDate) return
    const [year, month, day] = pickedDate.split('-')

    const transformedDate = `${month.padStart(2, "0")}-${day.padStart(2, "0")}-${year}`;
    const emailInput = document.getElementById("mail");
    const phoneInput = document.getElementById("phone-2");
    const nameInput = document.querySelector('[name="name"]');

    const res = await fetch(
      "https://way-for-pay-production.up.railway.app/payment",
      {
        method: "POST",
        body: JSON.stringify({
          id: timeSelected,
          date: transformedDate,
          name: nameInput.value,
          email: emailInput.value,
          phone: phoneInput?.value,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    if (res.ok) {
      const data = await res.json();
      window.location.assign(data.invoiceUrl);
    } else {
      const data = await res.json();
      toaster.show(data.message, { className: "toast-error" });
    }
  };
  Webflow.push(() => {
    $("form").submit(() => {
      onSubmit();
      return false;
    });
  });
});
