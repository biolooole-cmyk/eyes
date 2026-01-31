/**
 * Модуль анатомічної візуалізації ока
 * Анатомічно коректні пропорції та структури
 */

export class EyeAnatomy {
    constructor(svgElement) {
        this.svg = svgElement;
        this.ns = "http://www.w3.org/2000/svg";
        
        // Анатомічно правильні пропорції (в пікселях для viewBox 800x600)
        // Реальні розміри: очне яблуко ~24мм діаметр, рогівка ~11мм
        this.config = {
            eyeCenterX: 400,
            eyeCenterY: 300,
            eyeRadius: 120, // Радіус очного яблука (24мм в реальності)
            corneaRadius: 55, // Радіус рогівки (11мм)
            corneaThickness: 0.5, // Товщина рогівки відносно радіуса
            irisRadius: 20, // Радіус райдужки
            pupilRadius: 8, // Радіус зіниці (змінюється)
            lensWidth: 12, // Ширина кришталика
            lensHeight: 8, // Висота кришталика
            retinaThickness: 2, // Товщина сітківки
            maculaRadius: 3, // Радіус жовтої плями
            blindSpotRadius: 2, // Радіус сліпої плями
            opticNerveWidth: 15, // Ширина зорового нерва
        };
        
        this.currentLength = 24; // мм
        this.currentLensCurvature = 1.0;
        this.pathology = 'normal';
        
        this.init();
    }
    
    init() {
        // Очистити SVG
        this.svg.innerHTML = '';
        
        // Додати маркери для стрілок
        this.addMarkers();
        
        // Створити групи для різних частин
        this.createGroups();
    }
    
    addMarkers() {
        const defs = document.createElementNS(this.ns, 'defs');
        
        // Маркер для стрілок променів
        const marker = document.createElementNS(this.ns, 'marker');
        marker.setAttribute('id', 'arrowhead');
        marker.setAttribute('markerWidth', '10');
        marker.setAttribute('markerHeight', '10');
        marker.setAttribute('refX', '9');
        marker.setAttribute('refY', '3');
        marker.setAttribute('orient', 'auto');
        
        const polygon = document.createElementNS(this.ns, 'polygon');
        polygon.setAttribute('points', '0 0, 10 3, 0 6');
        polygon.setAttribute('fill', '#ffd700');
        
        marker.appendChild(polygon);
        defs.appendChild(marker);
        this.svg.appendChild(defs);
    }
    
    createGroups() {
        // Групи для різних шарів
        this.groups = {
            background: document.createElementNS(this.ns, 'g'),
            eye: document.createElementNS(this.ns, 'g'),
            structures: document.createElementNS(this.ns, 'g'),
            labels: document.createElementNS(this.ns, 'g'),
            rays: document.createElementNS(this.ns, 'g'),
            focus: document.createElementNS(this.ns, 'g'),
            correction: null // Створюється динамічно при потребі
        };
        
        Object.values(this.groups).forEach(g => {
            if (g) {
                this.svg.appendChild(g);
            }
        });
    }
    
    /**
     * Оновлює довжину очного яблука (для патологій)
     */
    setEyeLength(lengthMm) {
        this.currentLength = lengthMm;
        // Нормальна довжина 24мм, змінюємо пропорції
        const ratio = lengthMm / 24;
        this.config.eyeRadius = 120 * ratio;
        this.render();
    }
    
    /**
     * Встановлює кривизну кришталика
     */
    setLensCurvature(curvature) {
        this.currentLensCurvature = curvature;
        this.render();
    }
    
    /**
     * Встановлює патологію
     */
    setPathology(pathology) {
        this.pathology = pathology;
        this.render();
    }
    
    /**
     * Головний метод відмальовки
     */
    render() {
        // Очистити попередні елементи
        Object.values(this.groups).forEach(g => {
            g.innerHTML = '';
        });
        
        const { eyeCenterX, eyeCenterY, eyeRadius } = this.config;
        
        // 1. Склера (білок ока) - задня частина
        this.drawSclera(eyeCenterX, eyeCenterY, eyeRadius);
        
        // 2. Сітківка (внутрішній шар)
        this.drawRetina(eyeCenterX, eyeCenterY, eyeRadius);
        
        // 3. Склоподібне тіло
        this.drawVitreous(eyeCenterX, eyeCenterY, eyeRadius);
        
        // 4. Кришталик
        this.drawLens(eyeCenterX, eyeCenterY);
        
        // 5. Рогівка
        this.drawCornea(eyeCenterX, eyeCenterY);
        
        // 6. Райдужка та зіниця
        this.drawIrisAndPupil(eyeCenterX, eyeCenterY);
        
        // 7. Жовта пляма та сліпа пляма
        this.drawMaculaAndBlindSpot(eyeCenterX, eyeCenterY, eyeRadius);
        
        // 8. Зоровий нерв
        this.drawOpticNerve(eyeCenterX, eyeCenterY, eyeRadius);
        
        // 9. Патологічні зміни
        if (this.pathology !== 'normal') {
            this.drawPathology();
        }
    }
    
    drawSclera(cx, cy, radius) {
        // Склера - біла оболонка ока
        const sclera = document.createElementNS(this.ns, 'circle');
        sclera.setAttribute('cx', cx);
        sclera.setAttribute('cy', cy);
        sclera.setAttribute('r', radius);
        sclera.setAttribute('fill', '#ffffff');
        sclera.setAttribute('stroke', '#d0d0d0');
        sclera.setAttribute('stroke-width', '2');
        sclera.setAttribute('class', 'eye-structure');
        this.groups.eye.appendChild(sclera);
    }
    
    drawRetina(cx, cy, radius) {
        // Сітківка - тонкий внутрішній шар
        const retina = document.createElementNS(this.ns, 'circle');
        retina.setAttribute('cx', cx);
        retina.setAttribute('cy', cy);
        retina.setAttribute('r', radius - this.config.retinaThickness);
        retina.setAttribute('fill', 'rgba(255, 107, 107, 0.2)');
        retina.setAttribute('stroke', '#ff6b6b');
        retina.setAttribute('stroke-width', '1');
        retina.setAttribute('class', 'retina');
        this.groups.structures.appendChild(retina);
    }
    
    drawVitreous(cx, cy, radius) {
        // Склоподібне тіло - заповнює простір між кришталиком і сітківкою
        const vitreous = document.createElementNS(this.ns, 'circle');
        vitreous.setAttribute('cx', cx);
        vitreous.setAttribute('cy', cy);
        vitreous.setAttribute('r', radius - 5);
        vitreous.setAttribute('fill', 'rgba(240, 240, 240, 0.3)');
        vitreous.setAttribute('stroke', '#b0b0b0');
        vitreous.setAttribute('stroke-width', '1');
        vitreous.setAttribute('class', 'vitreous');
        this.groups.structures.appendChild(vitreous);
    }
    
    drawLens(cx, cy) {
        // Кришталик - двоопуклий, розташований за зіницею
        const { lensWidth, lensHeight } = this.config;
        const curvature = this.currentLensCurvature;
        
        // Позиція кришталика (трохи за зіницею)
        const lensX = cx;
        const lensY = cy - 15; // Трохи вище центру
        
        // Двоопукла форма з урахуванням кривизни
        const path = document.createElementNS(this.ns, 'path');
        const leftCurve = curvature * 3;
        const rightCurve = curvature * 3;
        
        const d = `M ${lensX - lensWidth} ${lensY - lensHeight/2}
                   Q ${lensX - lensWidth/2} ${lensY - lensHeight/2 - leftCurve}, ${lensX} ${lensY}
                   Q ${lensX + lensWidth/2} ${lensY - lensHeight/2 - rightCurve}, ${lensX + lensWidth} ${lensY - lensHeight/2}
                   Q ${lensX + lensWidth/2} ${lensY + lensHeight/2 + rightCurve}, ${lensX} ${lensY}
                   Q ${lensX - lensWidth/2} ${lensY + lensHeight/2 + leftCurve}, ${lensX - lensWidth} ${lensY - lensHeight/2}
                   Z`;
        
        path.setAttribute('d', d);
        path.setAttribute('fill', 'rgba(255, 248, 220, 0.8)');
        path.setAttribute('stroke', '#d4af37');
        path.setAttribute('stroke-width', '1.5');
        path.setAttribute('class', 'lens');
        this.groups.structures.appendChild(path);
    }
    
    drawCornea(cx, cy) {
        // Рогівка - опукла, прозора, передня частина ока
        // Анатомічно: рогівка має форму сегмента сфери з радіусом ~7.8мм
        const { corneaRadius } = this.config;
        
        // Рогівка має форму сегмента сфери (опуклий сегмент)
        const path = document.createElementNS(this.ns, 'path');
        const corneaY = cy - 50; // Верхня частина ока
        const corneaCurvature = 25; // Глибина опуклості
        
        // Опукла форма рогівки (сегмент сфери)
        // Для астигматизму - деформуємо
        let leftCurvature = corneaCurvature;
        let rightCurvature = corneaCurvature;
        
        if (this.pathology === 'astigmatism') {
            // Нерівна кривизна рогівки
            leftCurvature = corneaCurvature * 0.8;
            rightCurvature = corneaCurvature * 1.2;
        }
        
        const d = `M ${cx - corneaRadius} ${corneaY}
                   Q ${cx - corneaRadius/2} ${corneaY - leftCurvature}, ${cx} ${corneaY - corneaCurvature}
                   Q ${cx + corneaRadius/2} ${corneaY - rightCurvature}, ${cx + corneaRadius} ${corneaY}
                   A ${corneaRadius} ${corneaRadius * 0.6} 0 0 1 ${cx - corneaRadius} ${corneaY}
                   Z`;
        
        path.setAttribute('d', d);
        path.setAttribute('fill', 'rgba(232, 244, 248, 0.5)');
        path.setAttribute('stroke', '#5dade2');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('class', 'cornea');
        this.groups.structures.appendChild(path);
    }
    
    drawIrisAndPupil(cx, cy) {
        // Райдужка - кільце навколо зіниці
        const { irisRadius, pupilRadius } = this.config;
        
        // Райдужка
        const iris = document.createElementNS(this.ns, 'circle');
        iris.setAttribute('cx', cx);
        iris.setAttribute('cy', cy);
        iris.setAttribute('r', irisRadius);
        iris.setAttribute('fill', '#4a90e2');
        iris.setAttribute('stroke', '#2c5aa0');
        iris.setAttribute('stroke-width', '1.5');
        iris.setAttribute('class', 'iris');
        this.groups.structures.appendChild(iris);
        
        // Зіниця - отвір, не об'єкт (чорне коло)
        const pupil = document.createElementNS(this.ns, 'circle');
        pupil.setAttribute('cx', cx);
        pupil.setAttribute('cy', cy);
        pupil.setAttribute('r', pupilRadius);
        pupil.setAttribute('fill', '#000');
        pupil.setAttribute('class', 'pupil');
        this.groups.structures.appendChild(pupil);
    }
    
    drawMaculaAndBlindSpot(cx, cy, radius) {
        // Жовта пляма (макула) - центр сітківки
        const maculaX = cx;
        const maculaY = cy + radius * 0.3; // Трохи нижче центру
        
        const macula = document.createElementNS(this.ns, 'circle');
        macula.setAttribute('cx', maculaX);
        macula.setAttribute('cy', maculaY);
        macula.setAttribute('r', this.config.maculaRadius);
        macula.setAttribute('fill', 'rgba(255, 217, 61, 0.6)');
        macula.setAttribute('stroke', '#f4c430');
        macula.setAttribute('stroke-width', '1');
        macula.setAttribute('class', 'macula');
        this.groups.structures.appendChild(macula);
        
        // Сліпа пляма - місце виходу зорового нерва
        const blindSpotX = cx - radius * 0.4;
        const blindSpotY = cy + radius * 0.2;
        
        const blindSpot = document.createElementNS(this.ns, 'circle');
        blindSpot.setAttribute('cx', blindSpotX);
        blindSpot.setAttribute('cy', blindSpotY);
        blindSpot.setAttribute('r', this.config.blindSpotRadius);
        blindSpot.setAttribute('fill', 'rgba(139, 69, 19, 0.5)');
        blindSpot.setAttribute('stroke', '#8b4513');
        blindSpot.setAttribute('stroke-width', '1');
        blindSpot.setAttribute('class', 'blind-spot');
        this.groups.structures.appendChild(blindSpot);
    }
    
    drawOpticNerve(cx, cy, radius) {
        // Зоровий нерв - виходить з задньої частини ока
        const { opticNerveWidth } = this.config;
        const nerveX = cx - radius * 0.4;
        const nerveY = cy + radius * 0.2;
        
        // Основа нерва (в оці)
        const base = document.createElementNS(this.ns, 'circle');
        base.setAttribute('cx', nerveX);
        base.setAttribute('cy', nerveY);
        base.setAttribute('r', opticNerveWidth / 2);
        base.setAttribute('fill', '#6bcf7f');
        base.setAttribute('stroke', '#4a9d5f');
        base.setAttribute('stroke-width', '1.5');
        base.setAttribute('class', 'optic-nerve');
        this.groups.structures.appendChild(base);
        
        // Ствол нерва (за оком)
        const trunk = document.createElementNS(this.ns, 'ellipse');
        trunk.setAttribute('cx', nerveX - 30);
        trunk.setAttribute('cy', nerveY);
        trunk.setAttribute('rx', opticNerveWidth / 2);
        trunk.setAttribute('ry', opticNerveWidth / 2);
        trunk.setAttribute('fill', '#6bcf7f');
        trunk.setAttribute('stroke', '#4a9d5f');
        trunk.setAttribute('stroke-width', '1.5');
        trunk.setAttribute('class', 'optic-nerve');
        this.groups.structures.appendChild(trunk);
    }
    
    drawPathology() {
        switch(this.pathology) {
            case 'cataract':
                this.drawCataract();
                break;
            case 'astigmatism':
                this.drawAstigmatism();
                break;
        }
    }
    
    drawCataract() {
        // Катаракта - помутніння кришталика
        const { eyeCenterX, eyeCenterY } = this.config;
        const lensX = eyeCenterX;
        const lensY = eyeCenterY - 15;
        
        const cataract = document.createElementNS(this.ns, 'circle');
        cataract.setAttribute('cx', lensX);
        cataract.setAttribute('cy', lensY);
        cataract.setAttribute('r', 10);
        cataract.setAttribute('fill', 'rgba(200, 200, 200, 0.7)');
        cataract.setAttribute('stroke', '#999');
        cataract.setAttribute('stroke-width', '1');
        cataract.setAttribute('class', 'cataract-overlay');
        this.groups.structures.appendChild(cataract);
    }
    
    drawAstigmatism() {
        // Астигматизм - нерівна кривизна рогівки (візуалізується через деформацію)
        // Вже враховано в drawCornea через зміну форми
    }
    
    /**
     * Додає підписи до структур
     */
    addLabels(showLabels) {
        if (!showLabels) return;
        
        const { eyeCenterX, eyeCenterY, eyeRadius } = this.config;
        
        const labels = [
            { text: 'Рогівка', x: eyeCenterX, y: eyeCenterY - 80 },
            { text: 'Райдужка', x: eyeCenterX, y: eyeCenterY - 5 },
            { text: 'Зіниця', x: eyeCenterX, y: eyeCenterY + 5 },
            { text: 'Кришталик', x: eyeCenterX + 25, y: eyeCenterY - 10 },
            { text: 'Сітківка', x: eyeCenterX + eyeRadius - 10, y: eyeCenterY },
            { text: 'Жовта пляма', x: eyeCenterX, y: eyeCenterY + eyeRadius * 0.3 + 15 },
            { text: 'Зоровий нерв', x: eyeCenterX - eyeRadius * 0.4 - 20, y: eyeCenterY + eyeRadius * 0.2 },
        ];
        
        labels.forEach(label => {
            const text = document.createElementNS(this.ns, 'text');
            text.setAttribute('x', label.x);
            text.setAttribute('y', label.y);
            text.setAttribute('class', 'label');
            text.textContent = label.text;
            this.groups.labels.appendChild(text);
        });
    }
    
    /**
     * Повертає координати ключових точок для оптики
     */
    getOpticalPoints() {
        const { eyeCenterX, eyeCenterY, eyeRadius, corneaRadius, pupilRadius } = this.config;
        
        return {
            corneaCenter: { x: eyeCenterX, y: eyeCenterY - 50 },
            corneaRadius: corneaRadius,
            pupilCenter: { x: eyeCenterX, y: eyeCenterY },
            pupilRadius: pupilRadius,
            lensCenter: { x: eyeCenterX, y: eyeCenterY - 15 },
            retinaCenter: { x: eyeCenterX, y: eyeCenterY },
            retinaRadius: eyeRadius - this.config.retinaThickness,
            eyeLength: this.currentLength
        };
    }
}
