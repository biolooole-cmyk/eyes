/**
 * Модуль оптики ока
 * Фізично коректне заломлення світла та формування зображення
 */

export class EyeOptics {
    constructor(svgElement, anatomy) {
        this.svg = svgElement;
        this.anatomy = anatomy;
        this.ns = "http://www.w3.org/2000/svg";
        
        // Оптичні параметри
        this.config = {
            // Показники заломлення (реальні значення)
            nAir: 1.0,
            nCornea: 1.376, // Рогівка
            nAqueous: 1.336, // Водяниста волога
            nLens: 1.42, // Кришталик
            nVitreous: 1.336, // Склоподібне тіло
            
            // Фокусні відстані
            corneaFocalLength: 23, // мм
            lensFocalLength: 19, // мм (змінюється при акомодації)
            
            // Кількість променів для візуалізації
            numRays: 5
        };
        
        this.objectDistance = 100; // см
        this.lightIntensity = 1.0;
        this.showRays = true;
        this.showFocus = true;
    }
    
    /**
     * Встановлює відстань до об'єкта
     */
    setObjectDistance(distanceCm) {
        this.objectDistance = distanceCm;
        this.render();
    }
    
    /**
     * Встановлює інтенсивність світла
     */
    setLightIntensity(intensity) {
        this.lightIntensity = intensity;
        this.render();
    }
    
    /**
     * Встановлює видимість променів
     */
    setShowRays(show) {
        this.showRays = show;
        this.render();
    }
    
    /**
     * Встановлює видимість фокуса
     */
    setShowFocus(show) {
        this.showFocus = show;
        this.render();
    }
    
    /**
     * Головний метод відмальовки оптики
     */
    render() {
        const raysGroup = this.anatomy.groups.rays;
        const focusGroup = this.anatomy.groups.focus;
        
        raysGroup.innerHTML = '';
        focusGroup.innerHTML = '';
        
        if (!this.showRays && !this.showFocus) return;
        
        const opticalPoints = this.anatomy.getOpticalPoints();
        const pathology = this.anatomy.pathology;
        
        // Розрахувати фокусну відстань з урахуванням патологій
        const focalDistance = this.calculateFocalDistance(pathology, opticalPoints);
        
        // Намалювати промені світла
        if (this.showRays) {
            this.drawLightRays(opticalPoints, focalDistance, pathology);
        }
        
        // Намалювати фокус
        if (this.showFocus) {
            this.drawFocus(opticalPoints, focalDistance, pathology);
        }
    }
    
    /**
     * Розраховує фокусну відстань з урахуванням патологій
     */
    calculateFocalDistance(pathology, opticalPoints) {
        const { eyeLength, retinaRadius } = opticalPoints;
        const normalLength = 24; // мм
        
        let effectiveFocalLength;
        
        switch(pathology) {
            case 'myopia': // Короткозорість
                // Подовжене око, фокус перед сітківкою
                effectiveFocalLength = retinaRadius * 0.85;
                break;
                
            case 'hyperopia': // Далекозорість
                // Вкорочене око, фокус за сітківкою
                effectiveFocalLength = retinaRadius * 1.15;
                break;
                
            case 'astigmatism': // Астигматизм
                // Кілька фокусів (тут показуємо середній)
                effectiveFocalLength = retinaRadius * 0.95;
                break;
                
            default: // Норма
                effectiveFocalLength = retinaRadius;
        }
        
        return effectiveFocalLength;
    }
    
    /**
     * Малює промені світла з правильним заломленням
     */
    drawLightRays(opticalPoints, focalDistance, pathology) {
        const { corneaCenter, corneaRadius, pupilCenter, pupilRadius, lensCenter, retinaCenter, retinaRadius } = opticalPoints;
        
        // Паралельні промені від об'єкта (на нескінченності або далеко)
        const rayStartY = corneaCenter.y - corneaRadius - 30;
        const raySpacing = (pupilRadius * 2) / (this.config.numRays + 1);
        
        const rays = [];
        
        for (let i = 0; i < this.config.numRays; i++) {
            const startX = pupilCenter.x - pupilRadius + raySpacing * (i + 1);
            const startY = rayStartY;
            
            // Промінь до рогівки
            const ray1 = this.traceRayToCornea(startX, startY, corneaCenter, corneaRadius);
            if (!ray1) continue;
            
            // Заломлення в рогівці
            const ray2 = this.refractAtCornea(ray1, corneaCenter, corneaRadius);
            if (!ray2) continue;
            
            // Промінь через зіницю до кришталика
            const ray3 = this.traceRayToLens(ray2, pupilCenter, pupilRadius, lensCenter);
            if (!ray3) continue;
            
            // Заломлення в кришталику
            const ray4 = this.refractAtLens(ray3, lensCenter, pathology);
            if (!ray4) continue;
            
            // Промінь до сітківки
            const ray5 = this.traceRayToRetina(ray4, retinaCenter, retinaRadius, focalDistance, pathology);
            
            rays.push({
                segments: [ray1, ray2, ray3, ray4, ray5].filter(r => r),
                intensity: this.lightIntensity
            });
        }
        
        // Відмалювати промені
        rays.forEach(ray => {
            this.drawRayPath(ray, pathology);
        });
    }
    
    /**
     * Трасує промінь до рогівки
     */
    traceRayToCornea(startX, startY, corneaCenter, corneaRadius) {
        // Паралельний промінь (від далекого об'єкта)
        const endX = startX;
        const endY = corneaCenter.y - Math.sqrt(corneaRadius * corneaRadius - Math.pow(startX - corneaCenter.x, 2));
        
        if (isNaN(endY)) return null;
        
        return {
            start: { x: startX, y: startY },
            end: { x: endX, y: endY }
        };
    }
    
    /**
     * Заломлення в рогівці (закон Снелла)
     */
    refractAtCornea(ray, corneaCenter, corneaRadius) {
        const { start, end } = ray;
        
        // Нормаль до поверхні рогівки в точці заломлення
        const normalAngle = Math.atan2(end.y - corneaCenter.y, end.x - corneaCenter.x);
        
        // Напрямок падаючого променя
        const incidentAngle = Math.atan2(end.y - start.y, end.x - start.x);
        
        // Заломлення (закон Снелла: n1*sin(θ1) = n2*sin(θ2))
        const n1 = this.config.nAir;
        const n2 = this.config.nCornea;
        
        // Кут падіння відносно нормалі
        const angleOfIncidence = incidentAngle - normalAngle;
        const sinIncident = Math.sin(angleOfIncidence);
        
        // Перевірка на повне внутрішнє відбиття
        if (Math.abs(sinIncident) > n2 / n1) {
            return null;
        }
        
        const sinRefracted = (n1 / n2) * sinIncident;
        const angleOfRefraction = Math.asin(sinRefracted);
        const refractedAngle = normalAngle + angleOfRefraction;
        
        // Новий напрямок променя
        const length = 20;
        const newEnd = {
            x: end.x + length * Math.cos(refractedAngle),
            y: end.y + length * Math.sin(refractedAngle)
        };
        
        return {
            start: end,
            end: newEnd
        };
    }
    
    /**
     * Трасує промінь до кришталика
     */
    traceRayToLens(ray, pupilCenter, pupilRadius, lensCenter) {
        // Промінь проходить через зіницю до кришталика
        const { end } = ray;
        
        // Перевірка, чи промінь проходить через зіницю
        const dx = pupilCenter.x - end.x;
        const dy = pupilCenter.y - end.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > pupilRadius * 1.5) {
            // Промінь не проходить через зіницю - розсіюється
            return null;
        }
        
        // Напрямок до центру кришталика
        const angle = Math.atan2(lensCenter.y - end.y, lensCenter.x - end.x);
        const length = 15;
        
        return {
            start: end,
            end: {
                x: end.x + length * Math.cos(angle),
                y: end.y + length * Math.sin(angle)
            }
        };
    }
    
    /**
     * Заломлення в кришталику
     */
    refractAtLens(ray, lensCenter, pathology) {
        const { start, end } = ray;
        
        // Напрямок падаючого променя
        const incidentAngle = Math.atan2(end.y - start.y, end.x - start.x);
        
        // Нормаль до поверхні кришталика (залежить від позиції)
        // Кришталик має двоопуклу форму, тому нормаль залежить від точки входу
        const dx = end.x - lensCenter.x;
        const dy = end.y - lensCenter.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Спрощена модель: нормаль залежить від відстані від центру
        let normalAngle;
        if (dist < 3) {
            // Центральна частина - вертикальна нормаль
            normalAngle = Math.PI / 2;
        } else {
            // Крайові частини - радіальна нормаль
            normalAngle = Math.atan2(dy, dx) + Math.PI / 2;
        }
        
        // Заломлення
        const n1 = this.config.nAqueous;
        const n2 = this.config.nLens;
        
        const angleOfIncidence = incidentAngle - normalAngle;
        const sinIncident = Math.sin(angleOfIncidence);
        
        // Перевірка на повне внутрішнє відбиття
        if (Math.abs(sinIncident) > n2 / n1) {
            return null;
        }
        
        const sinRefracted = (n1 / n2) * sinIncident;
        const angleOfRefraction = Math.asin(sinRefracted);
        const refractedAngle = normalAngle + angleOfRefraction;
        
        // З урахуванням патологій
        let curvatureFactor = 1.0;
        if (pathology === 'astigmatism') {
            // Астигматизм - різне заломлення в різних напрямках
            curvatureFactor = 0.85 + Math.random() * 0.3;
        }
        
        const length = 30 * curvatureFactor;
        const newEnd = {
            x: end.x + length * Math.cos(refractedAngle),
            y: end.y + length * Math.sin(refractedAngle)
        };
        
        return {
            start: end,
            end: newEnd
        };
    }
    
    /**
     * Трасує промінь до сітківки
     */
    traceRayToRetina(ray, retinaCenter, retinaRadius, focalDistance, pathology) {
        const { start, end } = ray;
        
        // Напрямок променя
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        
        // Розрахувати точку перетину з сітківкою
        // Спрощено: продовжити промінь до фокусної відстані
        const length = focalDistance;
        
        let finalEnd = {
            x: end.x + length * Math.cos(angle),
            y: end.y + length * Math.sin(angle)
        };
        
        // Для астигматизму - кілька фокусів
        if (pathology === 'astigmatism') {
            // Додати невелике відхилення
            finalEnd.x += (Math.random() - 0.5) * 5;
            finalEnd.y += (Math.random() - 0.5) * 5;
        }
        
        // Перевірка, чи точка на сітківці
        const dx = finalEnd.x - retinaCenter.x;
        const dy = finalEnd.y - retinaCenter.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > retinaRadius) {
            // Продовжити до сітківки
            const scale = retinaRadius / dist;
            finalEnd = {
                x: retinaCenter.x + dx * scale,
                y: retinaCenter.y + dy * scale
            };
        }
        
        return {
            start: end,
            end: finalEnd
        };
    }
    
    /**
     * Відмальовує шлях променя
     */
    drawRayPath(ray, pathology) {
        const { segments, intensity } = ray;
        const raysGroup = this.anatomy.groups.rays;
        
        segments.forEach((segment, index) => {
            const line = document.createElementNS(this.ns, 'line');
            line.setAttribute('x1', segment.start.x);
            line.setAttribute('y1', segment.start.y);
            line.setAttribute('x2', segment.end.x);
            line.setAttribute('y2', segment.end.y);
            
            // Для катаракти - розсіяні промені
            if (pathology === 'cataract' && index >= 2) {
                line.setAttribute('class', 'light-ray-diffused');
                line.setAttribute('opacity', intensity * 0.3);
            } else {
                line.setAttribute('class', 'light-ray');
                line.setAttribute('opacity', intensity * 0.7);
            }
            
            raysGroup.appendChild(line);
        });
    }
    
    /**
     * Малює фокусну точку
     */
    drawFocus(opticalPoints, focalDistance, pathology) {
        const { retinaCenter, retinaRadius } = opticalPoints;
        const focusGroup = this.anatomy.groups.focus;
        
        // Розрахувати позицію фокуса
        const focusX = retinaCenter.x;
        let focusY;
        
        switch(pathology) {
            case 'myopia':
                // Фокус перед сітківкою
                focusY = retinaCenter.y - retinaRadius * 0.15;
                break;
            case 'hyperopia':
                // Фокус за сітківкою
                focusY = retinaCenter.y + retinaRadius * 0.15;
                break;
            case 'astigmatism':
                // Кілька фокусів
                for (let i = 0; i < 3; i++) {
                    const fY = retinaCenter.y - retinaRadius * 0.1 + i * 5;
                    this.drawFocusPoint(focusX + (i - 1) * 8, fY, focusGroup);
                }
                return;
            default:
                // Норма - фокус на сітківці
                focusY = retinaCenter.y;
        }
        
        this.drawFocusPoint(focusX, focusY, focusGroup);
        
        // Лінія фокуса
        const focusLine = document.createElementNS(this.ns, 'line');
        focusLine.setAttribute('x1', retinaCenter.x - retinaRadius);
        focusLine.setAttribute('y1', focusY);
        focusLine.setAttribute('x2', retinaCenter.x + retinaRadius);
        focusLine.setAttribute('y2', focusY);
        focusLine.setAttribute('class', 'focus-line');
        focusGroup.appendChild(focusLine);
    }
    
    /**
     * Малює точку фокуса
     */
    drawFocusPoint(x, y, group) {
        const circle = document.createElementNS(this.ns, 'circle');
        circle.setAttribute('cx', x);
        circle.setAttribute('cy', y);
        circle.setAttribute('r', 4);
        circle.setAttribute('class', 'focus-point');
        group.appendChild(circle);
    }
    
    /**
     * Оновлює відображення
     */
    update() {
        this.render();
    }
}

