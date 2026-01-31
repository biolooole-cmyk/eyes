/**
 * Головний модуль симуляції ока
 * Об'єднує анатомію, оптику та патології
 */

import { EyeAnatomy } from './anatomy.js';
import { EyeOptics } from './optics.js';
import { EyePathology } from './pathology.js';

class EyeSimulation {
    constructor() {
        this.svg = document.getElementById('eyeCanvas');
        this.anatomy = null;
        this.optics = null;
        this.pathology = null;
        
        this.currentPathology = 'normal';
        this.currentCorrection = null;
        this.showRays = true;
        this.showLabels = true;
        this.showFocus = true;
        
        this.init();
    }
    
    init() {
        // Ініціалізація модулів
        this.anatomy = new EyeAnatomy(this.svg);
        this.optics = new EyeOptics(this.svg, this.anatomy);
        this.pathology = new EyePathology(this.anatomy, this.optics);
        
        // Початковий рендер
        this.update();
        
        // Підключення обробників подій
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Кнопки патологій
        document.getElementById('btn-normal').addEventListener('click', () => {
            this.setPathology('normal');
            this.updateActiveButton('btn-normal');
        });
        
        document.getElementById('btn-myopia').addEventListener('click', () => {
            this.setPathology('myopia');
            this.updateActiveButton('btn-myopia');
        });
        
        document.getElementById('btn-hyperopia').addEventListener('click', () => {
            this.setPathology('hyperopia');
            this.updateActiveButton('btn-hyperopia');
        });
        
        document.getElementById('btn-astigmatism').addEventListener('click', () => {
            this.setPathology('astigmatism');
            this.updateActiveButton('btn-astigmatism');
        });
        
        document.getElementById('btn-cataract').addEventListener('click', () => {
            this.setPathology('cataract');
            this.updateActiveButton('btn-cataract');
        });
        
        // Кнопки корекції
        document.getElementById('btn-glasses').addEventListener('click', () => {
            this.setCorrection('glasses');
        });
        
        document.getElementById('btn-contacts').addEventListener('click', () => {
            this.setCorrection('contacts');
        });
        
        document.getElementById('btn-laser').addEventListener('click', () => {
            this.setCorrection('laser');
        });
        
        document.getElementById('btn-lens-replace').addEventListener('click', () => {
            this.setCorrection('lens-replace');
        });
        
        // STEM-режим слайдери
        const eyeLengthSlider = document.getElementById('eye-length');
        const eyeLengthValue = document.getElementById('eye-length-value');
        eyeLengthSlider.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            eyeLengthValue.textContent = value.toFixed(1);
            this.anatomy.setEyeLength(value);
            this.update();
        });
        
        const lensCurvatureSlider = document.getElementById('lens-curvature');
        const lensCurvatureValue = document.getElementById('lens-curvature-value');
        lensCurvatureSlider.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            lensCurvatureValue.textContent = value.toFixed(1);
            this.anatomy.setLensCurvature(value);
            this.update();
        });
        
        const objectDistanceSlider = document.getElementById('object-distance');
        const objectDistanceValue = document.getElementById('object-distance-value');
        objectDistanceSlider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            objectDistanceValue.textContent = value;
            this.optics.setObjectDistance(value);
            this.update();
        });
        
        const lightIntensitySlider = document.getElementById('light-intensity');
        const lightIntensityValue = document.getElementById('light-intensity-value');
        lightIntensitySlider.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            lightIntensityValue.textContent = value.toFixed(1);
            this.optics.setLightIntensity(value);
            this.update();
        });
        
        // Чекбокси відображення
        document.getElementById('show-rays').addEventListener('change', (e) => {
            this.showRays = e.target.checked;
            this.optics.setShowRays(this.showRays);
            this.update();
        });
        
        document.getElementById('show-labels').addEventListener('change', (e) => {
            this.showLabels = e.target.checked;
            this.update();
        });
        
        document.getElementById('show-focus').addEventListener('change', (e) => {
            this.showFocus = e.target.checked;
            this.optics.setShowFocus(this.showFocus);
            this.update();
        });
    }
    
    setPathology(pathology) {
        this.currentPathology = pathology;
        this.currentCorrection = null; // Скинути корекцію при зміні патології
        this.pathology.setPathology(pathology);
        this.updateInfo();
    }
    
    setCorrection(correction) {
        this.currentCorrection = correction;
        this.pathology.applyCorrection(correction);
        this.updateInfo();
    }
    
    updateActiveButton(activeId) {
        // Видалити активний клас з усіх кнопок
        document.querySelectorAll('.button-group .btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Додати активний клас до вибраної кнопки
        const activeBtn = document.getElementById(activeId);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }
    
    update() {
        // Оновити анатомію
        this.anatomy.render();
        
        // Додати підписи
        this.anatomy.addLabels(this.showLabels);
        
        // Оновити оптику
        this.optics.update();
        
        // Оновити інформацію
        this.updateInfo();
    }
    
    updateInfo() {
        const infoPanel = document.getElementById('info-content');
        const pathologyInfo = this.pathology.getPathologyDescription();
        
        let html = `
            <div class="info-item">
                <strong>${pathologyInfo.title}</strong>
            </div>
            <div class="info-item">
                ${pathologyInfo.description}
            </div>
        `;
        
        if (this.currentCorrection) {
            const corrections = {
                'glasses': 'Окуляри - додаткова лінза перед оком',
                'contacts': 'Контактні лінзи - лінза на рогівці',
                'laser': 'Лазерна корекція - зміна форми рогівки',
                'lens-replace': 'Заміна кришталика - штучний кришталик'
            };
            
            html += `
                <div class="info-item" style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #ddd;">
                    <strong>Корекція:</strong> ${corrections[this.currentCorrection]}
                </div>
            `;
        }
        
        // Додати STEM-інформацію
        const opticalPoints = this.anatomy.getOpticalPoints();
        html += `
            <div class="info-item" style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #ddd;">
                <strong>Параметри:</strong><br>
                Довжина ока: ${this.anatomy.currentLength.toFixed(1)} мм<br>
                Кривизна кришталика: ${this.anatomy.currentLensCurvature.toFixed(1)}<br>
                Відстань до об'єкта: ${this.optics.objectDistance} см
            </div>
        `;
        
        infoPanel.innerHTML = html;
    }
}

// Ініціалізація при завантаженні сторінки
document.addEventListener('DOMContentLoaded', () => {
    new EyeSimulation();
});
