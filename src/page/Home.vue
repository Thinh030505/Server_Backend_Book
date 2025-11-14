<template>
  <div>
    <!-- Hero Section -->
    <div class="bg-[#0F0F10] text-white md:px-[100px] xl:px-[160px]">
      <div class="grid grid-cols-1 md:grid-cols-2 items-center gap-[10px]">
        <!-- Left -->
        <div class="flex justify-center md:justify-start">
          <div class="w-full max-w-[520px] bg-transparent">
            <p class="text-gray-400 text-[20px] pt-[20px] text-center sm:text-left md:text-[25px] opacity-[40%] lg:text-left">
              Pro.Beyond.
            </p>
            <h1
              class="text-[75px] sm:text-[65px] md:text-[40px] lg:text-[96px] text-center whitespace-nowrap md:text-left font-light leading-tight"
            >
              IPhone 14 <span class="block md:inline font-semibold">Pro</span>
            </h1>
            <p class="text-gray-400 text-[16px] md:text-[18px] mb-[24px] text-center md:text-left">
              Created to change everything for the better. For everyone
            </p>
            <div class="flex justify-center md:justify-start">
              <button
                class="px-[56px] py-[16px] border border-white rounded-md hover:bg-white hover:text-black transition"
              >
                Shop Now
              </button>
            </div>
          </div>
        </div>

        <!-- Right -->
        <div class="flex justify-center">
          <div class="w-full flex justify-center md:border-none rounded-lg md:rounded-none md:p-0">
            <img
              src="/vite.svg"
              alt="iPhone 14 Pro"
              class="w-[250px] sm:w-[320px] md:w-[406px] h-auto object-contain"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Browse Category -->
    <div class="px-[20px] md:px-[160px] mt-[80px]">
      <div class="flex justify-between items-center">
        <h2 class="text-[20px] font-[500] sm:font-[500] sm:text-[24px]">
          Browse By Category
        </h2>
        <img class="w-[32px] h-[32px]" src="/vite.svg" alt="" />
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mt-[32px]">
        <div
          v-for="item in categories"
          :key="item.id"
          class="flex flex-col items-center bg-[#EBEBEB] p-6 rounded-xl"
        >
          <img :src="item.img" :alt="item.name" class="w-[40px] h-[40px]" />
          <p class="mt-[8px] font-[500] text-[14px]">{{ item.name }}</p>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="px-[20px] py-[20px] md:px-[160px] p-[40px]">
      <a-tabs default-active-key="1" :items="items" @change="onChange" />
    </div>

    <!-- Product List -->
    <div class="px-[20px] md:px-[160px] py-[40px]">
      <div
        class="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[16px]"
      >
        <div
          v-for="item in product"
          :key="item.id"
          class="bg-[#F6F6F6] border-none rounded-[10px] items-center pt-[72px]"
        >
          <div class="px-[25px] relative lg:px-[40px] xl:px-[54px]">
            <img :src="item.img" alt="" class="w-[160px] h-[160px]" />
            <span class="absolute top-[-35px] right-9">
              <i
                v-if="item.like"
                class="fa-solid fa-heart text-red-500"
              ></i>
              <i v-else class="fa-regular fa-heart"></i>
            </span>
          </div>
          <div class="mb-[24px]">
            <p class="pt-[16px] font-[500] text-center px-[16px]">
              {{ item.name }}
            </p>
            <p class="font-[500] text-[24px] text-center">{{ item.price }}</p>
            <div class="flex justify-center mt-4">
              <button class="bg-black px-[62px] py-[16px] rounded-md">
                <span class="text-[#FFFFFF]">Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- ... (các phần còn lại bạn copy theo đúng cấu trúc) -->
  </div>
</template>

<script setup>
import { ref } from "vue";
import { Tabs } from "ant-design-vue";

const categories = ref([
  { id: 1, name: "Phones", img: "/vite.svg" },
  { id: 2, name: "Phones", img: "/vite.svg" },
  { id: 3, name: "Phones", img: "/vite.svg" },
  { id: 4, name: "Phones", img: "/vite.svg" },
  { id: 5, name: "Phones", img: "/vite.svg" },
  { id: 6, name: "Phones", img: "/vite.svg" },
]);

const items = ref([
  { key: "1", label: "New Arrival" },
  { key: "2", label: "Bestseller" },
  { key: "3", label: "Featured Product" },
]);

const product = ref([
  {
    id: 1,
    name: "Apple iPhone 14 Pro Max 128GB Deep Purple (MQ9T3RX/A)",
    price: "$900",
    img: "/vite.svg",
    like: true,
  },
  {
    id: 2,
    name: "Apple iPhone 14 Pro Max 128GB Deep Purple (MQ9T3RX/A)",
    price: "$900",
    img: "/vite.svg",
    like: true,
  },
  {
    id: 3,
    name: "Apple iPhone 14 Pro Max 128GB Deep Purple (MQ9T3RX/A)",
    price: "$900",
    img: "/vite.svg",
    like: false,
  },
]);

const onChange = (key) => {
  console.log(key);
};
</script>
